import requests

url = "https://www.sciencedirect.com/cdn-cgi/challenge-platform/h/b/orchestrate/chl_page/v1?ray=9c13cc86688ed5cb"

payload = {}
headers = {
  'accept': '*/*',
  'accept-language': 'zh-CN,zh;q=0.9',
  # 'referer': 'https://www.sciencedirect.com/journal/phytochemistry-letters/vol/40/suppl/C?__cf_chl_rt_tk=I8nwRiK62dtLHoON7pkuiL1I6UIjc8m6S77rjQlJHeM-1754547344-1.0.1.1-ofYuBZGP2xoXVwnomOQG4RrSbaOKW4QMMBkpA56_oaQ',
  'sec-ch-ua': '"Not)A;Brand";v="8", "Chromium";v="138", "Google Chrome";v="138"',
  'sec-ch-ua-arch': '"arm"',
  'sec-ch-ua-bitness': '"64"',
  'sec-ch-ua-full-version': '"138.0.7204.185"',
  'sec-ch-ua-full-version-list': '"Not)A;Brand";v="8.0.0.0", "Chromium";v="138.0.7204.185", "Google Chrome";v="138.0.7204.185"',
  'sec-ch-ua-mobile': '?0',
  'sec-ch-ua-model': '""',
  'sec-ch-ua-platform': '"macOS"',
  'sec-ch-ua-platform-version': '"15.5.0"',
  'sec-fetch-dest': 'script',
  'sec-fetch-mode': 'no-cors',
  'sec-fetch-site': 'same-origin',
  'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
  # 'Cookie': 'EUID=50ce0b9d-8fee-403c-b001-e87aedb4e3b0; sd_session_id=22962ebf5605a2474e8abf098ec1b84572ecgxrqa; id_ab=AEG; _cfuvid=uEXKfsY_lsRcrZT6uTC6ZX3LgZO8x.IdVxGlXnpGums-1754547302981-0.0.1.1-604800000; AMCVS_4D6368F454EC41940A4C98A6%40AdobeOrg=1; cf_clearance=sUP6ScxNWZPhIbfe_J5OMLe.gzFfOFH0Gwz9R0tXKyM-1754547304-1.2.1.1-e0RNJjusmPlAF1OOqRMCvC0oB_R6tkMaPQXuJGx1OeP6vvnmOtPic8hzE4C3VemsL7NeeeL.7ytdrTTuQtJrB2ncLcOXBnVPcPK1sVfUG50KBQTimvHx1wsSOfwbrRQMrfl7gooKhWb2jnGLY5OueyCTl.eWhpQg7.fVGdlbvttU85Y.NYrlCUBijC4JOc0tm5oPFAmoDOEmEeoHhD1aComTbMqP4dHVdi0yMusl_9w; AMCV_4D6368F454EC41940A4C98A6%40AdobeOrg=179643557%7CMCIDTS%7C20308%7CMCMID%7C82405481849912014480482263813027467002%7CMCAAMLH-1755152104%7C11%7CMCAAMB-1755152104%7CRKhpRz8krg2tLO6pguXWp5olkAcUniQYPHaMWWgdJ3xzPWQmdj0y%7CMCOPTOUT-1754554504s%7CNONE%7CMCAID%7CNONE%7CMCCIDH%7C-1660478464%7CvVersion%7C5.5.0; MIAMISESSION=de2b8a25-cad3-4db0-baac-a233c8f23d84:3932000121; s_pers=%20c19%3Dsd%253Abrowse%253Ajournal%253Aissue%7C1754549122295%3B%20v68%3D1754547322238%7C1754549122296%3B%20v8%3D1754547322298%7C1849155322298%3B%20v8_s%3DFirst%2520Visit%7C1754549122298%3B; s_sess=%20s_cpc%3D0%3B%20e41%3D1%3B%20s_cc%3Dtrue%3B%20s_ppvl%3Dsd%25253Abrowse%25253Ajournal%25253Aissue%252C6%252C6%252C584%252C1200%252C584%252C1352%252C878%252C2%252CP%3B%20s_ppv%3Dsd%25253Abrowse%25253Ajournal%25253Aissue%252C6%252C6%252C584%252C1200%252C584%252C1352%252C878%252C2%252CP%3B; __cf_bm=JMTeJ7yRaQO2y6NxSVD4_Bbpl7KJBv1VPHTNk_dTjNo-1754547344-1.0.1.1-mtNgi_ailMVSo._vsPrGWnXP_kJpU.j.bbzKPCcr57UpOB_fZ0XFyHYp9wY_RTJCHurEOHuHc4913Y22d8yL3EARQUiiIgvXHyrAVDLqdtQ'
}

response = requests.request("GET", url, headers=headers, data=payload)

print(response.text)
