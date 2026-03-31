import playwright from 'playwright';

const { chromium } = playwright;

async function fetchData() {
  console.log('🚀 启动浏览器...');
  
  const browser = await chromium.launch({
    headless: false,
    args: ['--disable-blink-features=AutomationControlled'],
  });
  
  const page = await browser.newPage();
  
  console.log('📊 访问东方财富...');
  
  await page.goto('https://quote.eastmoney.com/center/gridlist.html#concept_board', {
    waitUntil: 'networkidle',
    timeout: 60000,
  });
  
  await page.waitForTimeout(3000);
  
  console.log('🔍 提取数据...');
  
  const sectorData = await page.evaluate(() => {
    const rows = document.querySelectorAll('table tbody tr');
    const data: Array<{ name: string; code: string; changePercent: number }> = [];
    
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
}

fetchData().catch(console.error);
