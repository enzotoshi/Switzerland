import base64
import os

images_dir = r"C:\Users\25011876\Downloads\Suiça\images"
output_py   = r"C:\Users\25011876\Downloads\Suiça\images_b64.py"

result = {}
for fname in os.listdir(images_dir):
    fpath = os.path.join(images_dir, fname)
    if fname.lower().endswith(('.png', '.jpg', '.jpeg')):
        with open(fpath, 'rb') as f:
            b64 = base64.b64encode(f.read()).decode('utf-8')
        ext = fname.rsplit('.', 1)[1].lower()
        mime = 'image/jpeg' if ext in ('jpg', 'jpeg') else 'image/png'
        result[fname] = f'data:{mime};base64,{b64}'
        print(f"Encoded: {fname} ({len(b64)//1024}kb)")

# Write out as importable dict for reference
with open(output_py, 'w') as f:
    f.write('IMAGES = {\n')
    for k, v in result.items():
        f.write(f'    "{k}": "{v[:60]}...",\n')
    f.write('}\n')
print("Done. Images ready for embedding.")
