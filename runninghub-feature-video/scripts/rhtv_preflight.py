#!/usr/bin/env python3
"""Read the current rhTV catalog through the local Codex MCP client. Never submits a job."""
import json
import os
from pathlib import Path
import queue
import shutil
import subprocess
import sys
import threading
import time

PRESETS = Path(__file__).resolve().parent.parent / 'references' / 'rhtv-presets.json'
ENDPOINT = 'https://www.runninghub.cn/canvas-api/v1/mcp'
SERVER = 'rhTV'


def require(ok, reason):
    if not ok:
        raise SystemExit(reason)


def read_json_lines(stream, messages):
    try:
        for line in stream:
            try:
                value = json.loads(line)
            except ValueError:
                continue
            if isinstance(value, dict):
                messages.put(value)
    finally:
        messages.put(None)


def inspect(cli, spec):
    proc = subprocess.Popen([cli, 'app-server', '--listen', 'stdio://'],
                            stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                            stderr=subprocess.DEVNULL, encoding='utf-8', errors='replace')
    incoming = queue.Queue()
    threading.Thread(target=read_json_lines, args=(proc.stdout, incoming), daemon=True).start()
    seq = 0

    def send(msg):
        proc.stdin.write(json.dumps(dict(jsonrpc='2.0', **msg)) + '\n')
        proc.stdin.flush()

    def rpc(method, params):
        nonlocal seq
        seq += 1
        send(dict(id=seq, method=method, params=params))
        deadline = time.monotonic() + 40
        while True:
            reply = incoming.get(timeout=max(0, deadline - time.monotonic()))
            require(reply is not None, '本机 Codex 连接结束，未取得完整结果。')
            if 'method' in reply:
                if 'id' in reply:
                    send(dict(id=reply['id'], error=dict(code=-32601, message='Not supported')))
                continue
            if reply.get('id') == seq:
                require('result' in reply, method + ' 未成功，请核对客户端、网络和授权。')
                return reply['result']

    def read(tool, args):
        require(tool in ('canvas_model_search', 'canvas_model_get'), '本脚本只允许读取模型信息。')
        result = rpc('mcpServer/tool/call', dict(threadId=tid, server=SERVER, tool=tool, arguments=args))
        require(not result.get('isError'), tool + ' 查询失败。请核对 rhTV 登录状态和网络。')
        body = result.get('structuredContent') or json.loads(result['content'][0]['text'])
        require(body.get('ok') is not False and 'data' in body, tool + ' 未返回有效模型信息。')
        return body['data']

    try:
        rpc('initialize', dict(clientInfo=dict(name='rhtv_preflight', version='1.0.0'),
                               capabilities=dict(experimentalApi=True)))
        send(dict(method='initialized', params={}))
        tid = rpc('thread/start', dict(cwd=os.getcwd(), ephemeral=True, sandbox='read-only'))['thread']['id']
        result = rpc('mcpServerStatus/list', dict(serverName=SERVER, threadId=tid, detail='toolsAndAuthOnly'))
        matches = [row for row in result['data'] if row.get('name') == SERVER]
        require(len(matches) == 1, '新任务未找到唯一的 rhTV。检查名称、地址和本机配置。')
        server = matches[0]
        url = server.get('httpUrl')
        require(not url or url.rstrip('/') == ENDPOINT, '任务加载的地址与 rhTV 设置不符，停止查询。')
        tools = server.get('tools', {})
        require({'canvas_model_search', 'canvas_model_get'} <= set(tools),
                'rhTV 未加载查询工具。检查 OAuth、网络和当前 Codex 版本。')
        matched = 0
        for kind in ('image', 'repair', 'video'):
            plan = spec[kind]
            items = read('canvas_model_search', dict(type='video' if kind == 'video' else 'image', query=plan['name'], size=200))['items']
            for bucket, code in plan['models'].items():
                available = any(x.get('modelCode') == code and x.get('name') == plan['name']
                                and x.get('available') and bucket in x.get('buckets', []) for x in items)
                if not available:
                    print(bucket, '当前目录未匹配目标版本，需按本次入口核实。')
                    continue
                detail = read('canvas_model_get', {'selector': code})
                fields = detail['schema']['properties']
                errors = []
                for k, value in plan['params'].items():
                    field = fields.get(k, {})
                    choices = [o.get('value') if isinstance(o, dict) else o
                               for o in (field.get('options') or [])]
                    # A switch like hd may have no options. Do not coerce 0 or 'false'.
                    if isinstance(value, bool):
                        valid = field.get('type') == 'boolean' and (
                            not choices or any(o is value for o in choices))
                    else:
                        valid = any(type(o) is type(value) and o == value for o in choices)
                    if not valid or field.get('readOnly', False):
                        errors.append(k)
                if plan['count'] not in detail.get('generateNum', []):
                    errors.append('count')
                if detail.get('modelCode') != code or not detail.get('available'):
                    errors.append('model')
                if errors:
                    print(bucket, '需复核', ', '.join(errors))
                    continue
                matched += 1
                print(bucket, code, '×', plan['count'], '参数可选')
        print('rhTV 模型目录读取成功。仅核对上述入口，未创建画布、估价或生成。')
        print('MJ 只接英文文字，banana3 仅修选中图的肢体问题。是否确实无参考还要回读节点。')
        print('严格首帧或首尾帧要另核 Standard 档，不能从参考模式推断。')
        if matched != sum(len(spec[k]['models']) for k in ('image','repair','video')):
            raise SystemExit(2)
    finally:
        try:
            proc.stdin.close()
            proc.wait(timeout=3)
        except (OSError, subprocess.TimeoutExpired):
            if proc.poll() is None:
                proc.terminate()


def main():
    spec = json.loads(PRESETS.read_text(encoding='utf-8'))
    require((spec['server'], spec['url']) == (SERVER, ENDPOINT), '预设中的 rhTV 名称或地址不符。')
    cli = shutil.which('codex')
    require(cli, '当前终端找不到 Codex CLI，可直接使用已连接的 rhTV MCP。')
    result = subprocess.run([cli, 'mcp', 'get', SERVER, '--json'], capture_output=True,
                            timeout=15, encoding='utf-8')
    require(result.returncode == 0, '未读到 rhTV 配置。先按开工说明检查本机 Codex MCP 连接。')
    cfg = json.loads(result.stdout)
    transport = cfg.get('transport', {})
    require(cfg.get('name') == SERVER and cfg.get('enabled')
            and transport.get('type') == 'streamable_http'
            and transport.get('url', '').rstrip('/') == ENDPOINT,
            'rhTV 未启用或地址不符。核对原连接，不覆盖同名配置。')
    inspect(cli, spec)


if __name__ == '__main__':
    try:
        main()
    except (queue.Empty, subprocess.TimeoutExpired):
        sys.exit('读取超时。先核对网络和 rhTV 状态，不要重复提交任务。')
    except (OSError, TypeError, KeyError, AttributeError, ValueError, IndexError):
        sys.exit('读取未完成。核对 Codex CLI 版本和 MCP 的当前工具定义。')
