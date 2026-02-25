const fs = require('fs');
const https = require('https');

const url = 'https://raw.githubusercontent.com/dwyl/english-words/master/words_alpha.txt';

https.get(url, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        const words = data.split(/\r?\n/).filter(Boolean);
        const validGuesses = {
            "5": [],
            "6": [],
            "7": []
        };

        for (const word of words) {
            if (word.length === 5) {
                validGuesses["5"].push(word.toLowerCase());
            } else if (word.length === 6) {
                validGuesses["6"].push(word.toLowerCase());
            } else if (word.length === 7) {
                validGuesses["7"].push(word.toLowerCase());
            }
        }

        fs.writeFileSync(
            './lib/validGuesses.json',
            JSON.stringify(validGuesses)
        );
        console.log('Successfully generated lib/validGuesses.json');
    });
}).on('error', (err) => {
    console.log('Error: ' + err.message);
});
