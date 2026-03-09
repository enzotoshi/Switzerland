import base64, os, sys

images_dir = r"C:\Users\25011876\Downloads\Suiça\images"
html_path  = r"C:\Users\25011876\Downloads\Suiça\index.html"

# Load HTML
with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

# Load all local images and replace references
for fname in os.listdir(images_dir):
    fpath = os.path.join(images_dir, fname)
    if fname.lower().endswith(('.png', '.jpg', '.jpeg')):
        with open(fpath, 'rb') as f:
            b64 = base64.b64encode(f.read()).decode('utf-8')
        ext = fname.rsplit('.', 1)[1].lower()
        mime = 'image/jpeg' if ext in ('jpg', 'jpeg') else 'image/png'
        data_uri = f'data:{mime};base64,{b64}'
        placeholder = f'./images/{fname}'
        if placeholder in html:
            html = html.replace(placeholder, data_uri)
            print(f"Embedded: {fname}")
        else:
            print(f"Not found in HTML: {fname}")

with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)

print(f"Done. HTML size: {len(html)//1024}kb")
