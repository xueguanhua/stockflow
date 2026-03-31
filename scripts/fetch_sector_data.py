#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
StockFlow 板块数据抓取脚本
每天抓取用户关注的板块数据，保存到 JSON 文件

使用方法:
    python scripts/fetch_sector_data.py

数据保存位置: data/sector_YYYYMMDD.json
"""

import requests
import json
import os
from datetime import datetime, date
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

# 用户关注的板块映射
# 从 Sina 获取
SECTOR_MAPPING = {
    # 行业板块 (新浪行业)
    "有色金属": {"source": "sina_industry", "code": "new_ysjs"},
    "通信设备": {"source": "sina_industry", "code": "new_dzxx"},  # 电子信息作为近似
    "半导体": {"source": "sina_industry", "code": "new_dzqj"},  # 电子器件作为近似
    # 概念板块 (新浪概念)
    "创新药": {"source": "sina_concept", "code": "gn_cxy"},
    "锂电池": {"source": "sina_concept", "code": "gn_ldc"},
}


def fetch_sina_industry():
    """从 Sina 获取行业板块数据"""
    print("从 Sina 获取行业板块数据...")
    
    url = "http://vip.stock.finance.sina.com.cn/q/view/newSinaHy.php"
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://finance.sina.com.cn/'
    }
    
    try:
        resp = requests.get(url, headers=headers, timeout=30)
        resp.encoding = 'gbk'
        text = resp.text
        
        # 解析 JSONP 格式
        json_str = text[text.find('{'):text.rfind('}')+1]
        data = json.loads(json_str)
        
        result = {}
        for user_name, config in SECTOR_MAPPING.items():
            if config["source"] != "sina_industry":
                continue
            
            code = config["code"]
            if code in data:
                parts = data[code].split(',')
                # parts: label,板块,公司家数,平均价格,涨跌额,涨跌幅,总成交量,总成交额,股票代码,个股-涨跌幅,个股-当前价,个股-涨跌额,股票名称
                if len(parts) >= 13:
                    change_pct = float(parts[5]) if parts[5] else 0  # 涨跌幅在index 5
                    result[user_name] = {
                        "source": "sina",
                        "code": code,
                        "changePercent": change_pct,
                        "volume": float(parts[6]) if parts[6] else 0,  # 总成交量
                        "turnover": float(parts[7]) if parts[7] else 0,  # 总成交额
                        "stockCount": int(parts[2]) if parts[2] else 0,
                        "leaderStock": parts[12] if len(parts) > 12 else "",  # 股票名称
                        "leaderChange": float(parts[9]) if len(parts) > 9 and parts[9] else 0,  # 个股-涨跌幅
                    }
                    print(f"  ✓ {user_name}: {change_pct}%")
            else:
                print(f"  ✗ {user_name}: 未找到 (code={code})")
        
        return result
        
    except Exception as e:
        print(f"  获取Sina行业数据失败: {e}")
        return {}


def fetch_sina_concept():
    """从 Sina 获取概念板块数据"""
    print("从 Sina 获取概念板块数据...")
    
    url = "http://money.finance.sina.com.cn/q/view/newFLJK.php"
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://finance.sina.com.cn/'
    }
    
    try:
        resp = requests.get(url, params={'param': 'class'}, headers=headers, timeout=30)
        resp.encoding = 'gbk'
        text = resp.text
        
        # 解析 JSONP 格式
        import re
        m = re.search(r'\{.+\}', text)
        if not m:
            print("  解析失败")
            return {}
            
        data = json.loads(m.group())
        
        result = {}
        for user_name, config in SECTOR_MAPPING.items():
            if config["source"] != "sina_concept":
                continue
            
            code = config["code"]
            if code in data:
                parts = data[code].split(',')
                # parts: label,板块,公司家数,平均价格,涨跌额,涨跌幅,总成交量,总成交额,股票代码,个股-涨跌幅,个股-当前价,个股-涨跌额,股票名称
                if len(parts) >= 13:
                    change_pct = float(parts[5]) if parts[5] else 0  # 涨跌幅在index 5
                    result[user_name] = {
                        "source": "sina",
                        "code": code,
                        "changePercent": change_pct,
                        "volume": float(parts[6]) if parts[6] else 0,  # 总成交量
                        "turnover": float(parts[7]) if parts[7] else 0,  # 总成交额
                        "stockCount": int(parts[2]) if parts[2] else 0,
                        "leaderStock": parts[12] if len(parts) > 12 else "",  # 股票名称
                        "leaderChange": float(parts[9]) if len(parts) > 9 and parts[9] else 0,  # 个股-涨跌幅
                    }
                    print(f"  ✓ {user_name}: {change_pct}%")
            else:
                print(f"  ✗ {user_name}: 未找到 (code={code})")
        
        return result
        
    except Exception as e:
        print(f"  获取Sina概念数据失败: {e}")
        return {}


def save_to_json(data, filepath):
    """保存数据到 JSON 文件"""
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"数据已保存到: {filepath}")


def main():
    print("=" * 50)
    print(f"StockFlow 板块数据抓取")
    print(f"时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 50)
    
    today = date.today()
    today_str = today.strftime("%Y%m%d")
    
    all_data = {
        "date": today_str,
        "fetchTime": datetime.now().isoformat(),
        "sectors": {}
    }
    
    # 从 Sina 获取行业板块数据
    industry_data = fetch_sina_industry()
    all_data["sectors"].update(industry_data)
    
    time.sleep(0.5)
    
    # 从 Sina 获取概念板块数据
    concept_data = fetch_sina_concept()
    all_data["sectors"].update(concept_data)
    
    # 保存数据
    data_dir = os.path.join(os.path.dirname(__file__), "..", "data")
    filepath = os.path.join(data_dir, f"sector_{today_str}.json")
    save_to_json(all_data, filepath)
    
    # 同时复制到 public/data 目录（供前端直接读取）
    public_data_dir = os.path.join(os.path.dirname(__file__), "..", "public", "data")
    public_filepath = os.path.join(public_data_dir, f"sector_{today_str}.json")
    save_to_json(all_data, public_filepath)
    
    # 统计
    success_count = len(all_data["sectors"])
    total_count = len(SECTOR_MAPPING)
    print(f"\n完成: 成功 {success_count}/{total_count} 个板块")
    
    return all_data


if __name__ == "__main__":
    main()