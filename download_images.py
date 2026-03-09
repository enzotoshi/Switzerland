import ssl
import urllib.request
import json
import os

ssl._create_default_https_context = ssl._create_unverified_context

filenames = {
    "tell.jpg": "File:William_Tell_Monument_Altdorf.jpg",
    "red_cross.jpg": "File:Palais_des_Nations_Geneve_1930s.jpg",
    "train.jpg": "File:Landwasserviadukt_(2006).jpg",
    "alphorn.jpg": "File:Zollt_ein_Alphornbläser.jpg",
    "zurich.jpg": "File:Zurich_Limmat_River.jpg",
    "geneva.jpg": "File:Geneve_2005_001_Jet_d_eau.jpg"
}

req = urllib.request.build_opener()
req.addheaders = [('User-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)')]
urllib.request.install_opener(req)

out_dir = "C:/Users/25011876/Downloads/Suiça/images/"
os.makedirs(out_dir, exist_ok=True)

for name, wiki_file in filenames.items():
    print(f"Resolving {name}...")
    api_url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(wiki_file)}&prop=imageinfo&iiprop=url&format=json"
    try:
        response = urllib.request.urlopen(api_url)
        data = json.loads(response.read().decode('utf-8'))
        pages = data['query']['pages']
        page = list(pages.values())[0]
        image_url = page['imageinfo'][0]['url']
        print(f"Downloading from {image_url}...")
        
        req_img = urllib.request.Request(image_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req_img) as response, open(os.path.join(out_dir, name), 'wb') as out_file:
            data = response.read()
            out_file.write(data)
        print(f"Success: {name}")
    except Exception as e:
        print(f"Error resolving/downloading {name}: {e}")
