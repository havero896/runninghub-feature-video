#!/usr/bin/env python3
"""Offline check for an English image prompt and an optional rhTV MJ node snapshot."""
import argparse
import json
import re
from pathlib import Path

PRESET = Path(__file__).resolve().parent.parent / 'references' / 'rhtv-presets.json'
REFERENCES = re.compile(
    r'https?://|www\.|data:\s*image/|file:/{2}|@\s*(?:image|ref)|\b(?:image|photo|reference|ref)\s*#?\s*\d+'
    r'|\.(?:jpe?g|webp|png|gif|avif|heic)\b|(?:^|\s)--[a-z]|[<>]\s*(?:image|url)|\b(?:attached|uploaded|provided|reference)\s+(?:photo|image|picture)\b',re.I)
REF_FIELDS = ('iw','sw','sref','oref','cref','imageUrls','images','styleReference','styleImageUrls','imageUrl')


def require(ok, why):
    if not ok:
        raise ValueError(why)


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def check_text(text):
    require(bool(re.search('[a-zA-Z]',text)) and not re.search(r'[\u3400-\u9fff]',text),
            '请仅保留英文提示词正文，删去中文说明和参数标题')
    require(not REFERENCES.search(text), '正文含图片引用、路径、链接或尾参，请改成独立的英文画面描述')
    require('~~~' not in text and chr(96)*3 not in text, '仅保留可复制正文，去掉代码围栏')


def params(p, spec, prompt):
    require(p['prompt'].strip()==prompt, '提交稿与本地英文正文不同')
    require(all(p.get(k)==v and type(p.get(k)) is type(v) for k,v in spec['params'].items()),
            '画幅或高清选项不符，按悠船预设核对')
    require(all(p.get(k) in (None, '', [], {}) for k in REF_FIELDS), '存在图片、风格引用或图像权重')


def check(prompt, node=None, command=None):
    spec = read(PRESET)['image']
    code = spec['models']['TEXT_IMAGE']
    check_text(prompt)
    if command is not None:
        src=command['input']['node']
        g=src['generator']
        require(src['type']=='image' and g['mode']=='TEXT_IMAGE' and g['model']==code,
                '待建节点不是指定悠船文生图入口')
        inp=src.get('inputs') or {}
        require(isinstance(inp,dict) and all(not v for v in inp.values()), '待建节点有输入连线')
        require(type(g['count']) is int and g['count']==spec['count'], '本批生成数量不符')
        params(g['params'],spec,prompt)
    if node is not None:
        d=node['data']
        require(d['model']['modelCode']==code and d['model']['mode'] in ('text-image','TEXT_IMAGE'),
                '回读的型号或模式不符')
        require(d['inputs']==[], '回读有上游输入，应清空全部图像与风格连线')
        if command is not None:
            require(node['scope']['canvasId']==command['canvasId'] and node['name']==src['name'],
                    '回读画布或节点名称不同')
        params(d['params'],spec,prompt)


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('prompt',type=Path)
    cli.add_argument('--node',type=Path,help='canvas_node_get 已解包的 data 实体')
    cli.add_argument('--command',type=Path,help='本次 canvas_node_create 输入 JSON')
    args=cli.parse_args()
    try:
        check(args.prompt.read_text(encoding='utf-8-sig').strip(),
              read(args.node) if args.node else None, read(args.command) if args.command else None)
    except (OSError, ValueError, KeyError, AttributeError, TypeError) as e:
        cli.error('核对未完成，请检查资料和实际节点。'+str(e))
    print('本地文本初检完成。', '已核待建参数与批量。' if args.command else '未查批量。',
          '已核回读型号、设置与零输入。' if args.node else '未查画布节点。',
          '请人工复核英文语义、最终画布和估价。未联网、未生成。')


if __name__=='__main__':
    main()
