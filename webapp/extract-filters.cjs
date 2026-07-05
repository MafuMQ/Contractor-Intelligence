const fs = require('fs');

async function extract() {
  try {
    const res = await fetch('https://easytenders.co.za/tenders');
    const html = await res.text();
    
    // We want to find the <select> blocks for province, industry, and status
    const extractSelectOptions = (name) => {
      const selectRegex = new RegExp(`<select[^>]*name="${name}"[^>]*>([\\s\\S]*?)<\\/select>`, 'i');
      const match = html.match(selectRegex);
      if (!match) return [];
      
      const optionsHtml = match[1];
      const optionRegex = /<option[^>]*value="([^"]+)"[^>]*>([^<]+)<\/option>/gi;
      const options = [];
      let optMatch;
      while ((optMatch = optionRegex.exec(optionsHtml)) !== null) {
        if (optMatch[1]) { // ignore empty values
          options.push({ value: optMatch[1], label: optMatch[2].trim() });
        }
      }
      return options;
    };

    console.log("=== PROVINCE ===");
    console.table(extractSelectOptions('province'));

    console.log("\n=== INDUSTRY ===");
    console.table(extractSelectOptions('industry'));

    console.log("\n=== STATUS ===");
    console.table(extractSelectOptions('status'));

  } catch (err) {
    console.error(err);
  }
}

extract();
