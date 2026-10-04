const fs = require('fs');
const Jimp = require('jimp');

async function main() {
    try {
        console.log("Loading image...");
        const image = await Jimp.read('src/imports/image.png');
        
        const w = image.bitmap.width;
        const h = image.bitmap.height;
        
        console.log(`Original size: ${w}x${h}`);
        
        // Find the center square
        const size = Math.min(w, h);
        const x = (w - size) / 2;
        const y = (h - size) / 2;
        
        console.log(`Cropping a ${size}x${size} square at (${x}, ${y})...`);
        image.crop(x, y, size, size);
        
        console.log("Saving to assets/icon.png...");
        if (!fs.existsSync('assets')) {
            fs.mkdirSync('assets');
        }
        await image.writeAsync('assets/icon.png');
        await image.writeAsync('assets/splash.png'); // Need splash as well
        console.log("Done!");
    } catch(err) {
        console.error(err);
    }
}

main();
