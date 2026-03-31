const { chromium } = require('playwright');

async function fetchData() {
  console.log('🚀 启动浏览器...');
  
  const browser = await chromium.launch({
    headless: false,
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-sandbox',
      '--disable-setuid-sandbox',
    ],
  });
  
  const page = await browser.newPage();
  
  console.log('📊 访问东方财富...');
  
  try {
    await page.goto('https://quote.eastmoney.com/center/gridlist.html#concept_board', {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    
    console.log('⏳ 等待页面加载...');
    await page.waitForTimeout(5000);
    
    console.log('🔍 提取数据...');
    
    const sectorData = await page.evaluate(() => {
      const rows = document.querySelectorAll('table tbody tr');
      const data = [];
      
      rows.forEach((row) => {
        const cells = row.querySelectorAll('td');
        if (cells.length >= 4) {
          const name = cells[1]?.textContent?.trim() || '';
          const code = cells[0]?.textContent?.trim() || '';
          const changeText = cells[3]?.textContent?.trim() || '0';
          const changePercent = parseFloat(changeText.replace('%', '').replace('+', '')) || 0;
          
          if (name && code) {
            data.push({ name, code, changePercent });
          }
        }
      });
      
      return data;
    });
    
    await browser.close();
    
    console.log(`\n✅ 获取到 ${sectorData.length} 条板块数据\n`);
    
    sectorData.slice(0, 10).forEach((s, i) => {
      console.log(`  ${i + 1}. ${s.name} (${s.code}) - ${s.changePercent}%`);
    });
    
    if (sectorData.length > 10) {
      console.log(`  ... 还有 ${sectorData.length - 10} 条`);
    }
    
    return sectorData;
  } catch (error) {
    console.error('❌ 访问失败:', error.message);
    await browser.close();
    return [];
  }
}

fetchData().catch(console.error);
