#!/usr/bin/env python3
"""Audit an authored layout in design px. Excludes animated transforms and glyph outlines."""
import argparse
import json
import math
import sys
from pathlib import Path

def audit(doc):
    errors, seen, text = [], 0, 0
    def err(where, msg):
        errors.append(f"{where}  {msg}")
    def check_value(where, key, val, positive=False, signed=False):
        if type(val) not in (float, int) or not math.isfinite(val):
            err(where, f"{key} 缺少有效数值")
        elif val % 2:
            err(where, f"{key} = {val}，须为偶数 px")
        elif (positive and val <= 0) or (not signed and val < 0):
            err(where, f"{key} = {val}，超出允许范围")
    def visit(n, parent, ids):
        nonlocal seen, text
        if not isinstance(n, dict) or not isinstance(n.get("id"), str) or not n["id"].strip():
            err(parent, "图层缺 id")
            return
        key = n["id"]
        path = (parent + "/" + key) if parent else key
        if key in ids:
            err(path, "同级重名，无法可靠对照")
        ids.add(key)
        kind = n.get("k")
        if kind not in ("group","text","rect","pic","icon"):
            err(path, "未知图层类型")
        seen += 1
        for prop in ("x","y","w","h"):
            check_value(path, prop, n.get(prop), prop in ("w","h"), prop in ("x","y"))
        for prop in ("gap","rowGap","columnGap","pad","pt","pr","pb","pl","r","paragraphSpacing"):
            if prop in n:
                check_value(path,prop,n[prop])
        if kind == "text":
            text += 1
            for prop in ("sz","lh","tracking"):
                check_value(path, prop, n.get(prop), prop != "tracking", prop == "tracking")
            if n.get("trackingUnit","PIXELS") not in ("px","PIXELS"):
                err(path, "字距必须换算为 px")
            if not isinstance(n.get("v"),str) or not n["v"].strip():
                err(path, "用真实文案验收")
            elif "  " in n["v"] or "　" in n["v"] or "\t" in n["v"]:
                err(path,"发现对齐空格，请拆为图层并设置间距")
            if all(isinstance(n.get(v),(float,int)) for v in ("h","lh")) and n["lh"]>n["h"]:
                err(path, "行高超过文字框高度")
        if kind=="group":
            children=n.get("ch")
            if not isinstance(children,list) or not children:
                err(path, "容器缺子层")
            else:
                local=set()
                for item in children:
                    visit(item,path,local)
        elif "ch" in n:
            err(path, "含子层的节点应标为 group")
    views = doc.get("views") if isinstance(doc,dict) else None
    if not isinstance(views,list) or not views:
        err("views","至少提供一个真实状态")
    else:
        ids=set()
        for view in views:
            if not isinstance(view,dict) or view.get("k")!="group":
                err("views","每个画板须为 group")
            visit(view,"",ids)
    if not text:
        err("views","缺可核查的文字层，不能用整屏截图代替")
    return {"boards":len(views) if isinstance(views,list) else 0,"nodes":seen,"text":text,"errors":errors}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("layout",type=Path)
    a=p.parse_args()
    try:
        result=audit(json.loads(a.layout.read_text(encoding="utf-8")))
    except (OSError,ValueError,TypeError,OverflowError) as exc:
        print(f"未能检查  {exc}",file=sys.stderr)
        return 2
    print(json.dumps(result,ensure_ascii=False,indent=2))
    return int(bool(result["errors"]))
if __name__=="__main__":
    sys.exit(main())
