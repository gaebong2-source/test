import requests

# 개발자 도구에서 복사한 실제 API 주소
url = "https://new.land.naver.com/api/articles/houselist"

# 네이버 부동산 API 요청에 필요한 헤더 (차단 방지용 포함)
headers = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    ),
    "Referer": "https://new.land.naver.com/",
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
    "Accept-Encoding": "gzip, deflate, br",
    "Connection": "keep-alive",
    "Sec-Fetch-Dest": "empty",
    "Sec-Fetch-Mode": "cors",
    "Sec-Fetch-Site": "same-origin",
    "Sec-Ch-Ua": '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
    "Sec-Ch-Ua-Mobile": "?0",
    "Sec-Ch-Ua-Platform": '"Windows"',
}

# 검색 조건 (필터링 파라미터)
params = {
    "cortarNo": "1123010300",   # 법정동 코드
    "order": "rank",
    "realEstateType": "SGJT:A1",  # 상가주택/아파트 등 타입
    "tradeType": "A1",            # 매매/전세 등
    "tag": "RETAIL",              # 상가/사무실 등
    # 필요 시 지도 좌표 파라미터 추가
    # "leftLon": "...",
    # "rightLon": "...",
    # "topLat": "...",
    # "bottomLat": "...",
}

response = requests.get(url, headers=headers, params=params)

if response.status_code == 200:
    items = response.json().get("articleList", [])
    for item in items:
        print(f"[{item['atclNm']}] 가격: {item['prc']} / 층수: {item['flrInfo']}")
else:
    print("요청 실패:", response.status_code)
