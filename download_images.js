const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const images = {
  'margherita.jpg': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&q=80',
  'pepperoni.jpg': 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&q=80',
  'vegburger.jpg': 'https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=500&q=80',
  'baconburger.jpg': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80',
  'fries.jpg': 'https://www.bing.com/images/search?view=detailv2&iss=sbi&FORM=recidp&sbisrc=ImgDropper&q=French%20Fries%20Recipe:%20How%20to%20make%20French%20Fries%20Recipe%20at%20Home%20|%20Homemade%20French%20Fries%20Recipe&imgurl=https://bing.com/th?id=OSK.a16ce50b51b00320bb384a5b15521925&idpbck=1&sim=4&pageurl=35df2d36abe7898285ef84d946846210&filters=ForceHighConfRecipe:%22true%22&idpp=recipe',
  'cola.jpg': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&q=80',
  'coldcoffee.jpg': 'https://www.bing.com/th/id/OIP.zUHF2fBdSUaJDyhQuX5etQHaLH?w=185&h=211&c=8&rs=1&qlt=90&o=6&dpr=1.3&pid=3.1&rm=2',
  'cake.jpg': 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80',
  'default.png': 'https://placehold.co/400x400/CCCCCC/FFFFFF/png?text=No+Image'
};

const download = (filename, url) => {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    lib.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return download(filename, res.headers.location).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
         return reject(new Error('Failed with status: ' + res.statusCode));
      }
      
      const file = fs.createWriteStream(path.join(__dirname, 'public', 'uploads', filename));
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(path.join(__dirname, 'public', 'uploads', filename), () => {});
      reject(err);
    });
  });
};

(async () => {
  for (const [filename, url] of Object.entries(images)) {
    try {
      await download(filename, url);
      console.log('Downloaded natively:', filename);
    } catch (e) {
      console.error('Failed to download natively:', filename, e.message);
    }
  }
})();
