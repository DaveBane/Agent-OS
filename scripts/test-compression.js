/**
 * Test script for code compression utilities
 * Run with: node scripts/test-compression.js
 */

const pako = require("pako");

// Simulate compression functions
function compressCode(code) {
  try {
    const compressed = pako.gzip(code);
    return Buffer.from(compressed).toString("base64");
  } catch (error) {
    console.error("Compression failed:", error);
    return code;
  }
}

function decompressCode(compressedCode) {
  try {
    const binary = Buffer.from(compressedCode, "base64");
    return pako.ungzip(binary, { to: "string" });
  } catch (error) {
    console.error("Decompression failed:", error);
    return compressedCode;
  }
}

// Test with sample HTML
const sampleHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Calculator</title>
    <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
    <div id="root"></div>
    <script type="text/babel">
        const Calculator = () => {
            const [display, setDisplay] = React.useState('0');
            const [memory, setMemory] = React.useState(0);
            
            const handleNumber = (num) => {
                setDisplay(display === '0' ? String(num) : display + num);
            };
            
            const handleOperation = (op) => {
                // Implementation here
            };
            
            return (
                <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
                        <div className="bg-slate-900 text-white text-right text-4xl p-4 rounded-lg mb-4 font-mono">
                            {display}
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            {/* Calculator buttons */}
                        </div>
                    </div>
                </div>
            );
        };
        
        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<Calculator />);
    </script>
</body>
</html>
`.trim();

// Test compression
console.log("🧪 Testing Code Compression...\n");
console.log("Original size:", sampleHTML.length, "bytes");

const compressed = compressCode(sampleHTML);
console.log("Compressed size:", compressed.length, "bytes");

const ratio = ((1 - compressed.length / sampleHTML.length) * 100).toFixed(1);
console.log("Compression ratio:", ratio + "%");

// Test decompression
const decompressed = decompressCode(compressed);
console.log("\n✅ Decompression successful:", decompressed === sampleHTML);

if (decompressed === sampleHTML) {
  console.log("✅ Data integrity verified - perfect match!");
} else {
  console.log("❌ Data integrity failed - mismatch detected");
}

console.log("\n📊 Summary:");
console.log(`  Input: ${sampleHTML.length} bytes`);
console.log(`  Output: ${compressed.length} bytes`);
console.log(
  `  Saved: ${
    sampleHTML.length - compressed.length
  } bytes (${ratio}% reduction)`
);
