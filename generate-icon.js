const fs = require('fs');
const { createCanvas } = require('canvas');

const width = 64;
const height = 64;
const canvas = createCanvas(width, height);
const ctx = canvas.getContext('2d');

// Basic logo: A blue circle with a white link-like shape 
// Background
ctx.fillStyle = '#3d8bf4';
ctx.beginPath();
ctx.arc(width / 2, height / 2, 30, 0, Math.PI * 2);
ctx.fill();

// White inner
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 4;
ctx.lineCap = 'round';
ctx.lineJoin = 'round';

// Draw link icon roughly
ctx.beginPath();
ctx.moveTo(22, 38);
ctx.arc(26, 38, 8, Math.PI * 0.5, Math.PI * 1.5, false); // bottom left loop
ctx.lineTo(32, 22); // line to top right loop
ctx.arc(38, 26, 8, Math.PI * 1.5, Math.PI * 0.5, false); // top right loop
ctx.lineTo(26, 38);
ctx.stroke();

const buffer = canvas.toBuffer('image/png');
fs.writeFileSync('assets/icon.png', buffer);
console.log('PNG icon generated at assets/icon.png');
