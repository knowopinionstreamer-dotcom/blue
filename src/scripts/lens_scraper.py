import sys
import requests
import json
import re

def scrape_lens(image_url):
    url = f'https://lens.google.com/uploadbyurl?url={image_url}'
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
    }
    try:
        response = requests.get(url, headers=headers, timeout=10)
        # Look for product titles in the visual matches
        # We hunt for text surrounded by quotes that looks like a title
        raw_titles = re.findall(r'"([A-Z][^"
]{10,80})"', response.text)
        # Filter out junk like 'Search', 'Images', etc.
        junk = ['Search', 'Images', 'Google', 'Poshmark', 'Mercari', 'eBay', 'Amazon']
        clean_titles = [t for t in raw_titles if not any(j in t for j in junk)]
        
        return {
            'success': True,
            'titles': list(dict.fromkeys(clean_titles[:15])), # Keep top 15 results
        }
    except Exception as e:
        return {'success': False, 'error': str(e)}

if __name__ == '__main__':
    if len(sys.argv) > 1:
        print(json.dumps(scrape_lens(sys.argv[1])))
