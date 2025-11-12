//  function parseInvoiceData(text) {
//     const clean = s => s?.replace(/\s+/g, ' ').trim() || null;
//     const invoiceNumber = clean(text.match(/Rechnungs Nr:\n([A-Z0-9]+)/)?.[1]);
//     const orderNumber = clean(text.match(/Auftragsnummer\n([A-Z0-9]+)/)?.[1]);
//     const invoiceDate = clean(text.match(/Rechnungs Datum\s+([0-9.]+)/)?.[1]);
//     const customerMatch = text.match(/Lieferanschrift:\nRechnung\n([^]+?)GLN:/);
//     const customerName = customerMatch ? clean(customerMatch[1].split('\n')[0]) : null;
//     const customerAddress = customerMatch ? clean(
//       customerMatch[1].split('\n').slice(1).join(', ')
//     ) : null;

//     const itemLines = [...text.matchAll(/(\d+)\s+\d+\n(Stück|Stk)\n([A-Z0-9-]+)\s+([^\n]+)\s+([\d.,]+)\s+(\d+%)\s+([\d.,]+)\s+([\d.,]+)/g)];
//     const items = itemLines.map(match => ({
//       position: parseInt(match[1], 10),
//       quantity: clean(match[2]),
//       articleNumber: clean(match[3]),
//       name: clean(match[4]),
//       netTotal: clean(match[5]),
//       mwst: clean(match[6]),
//       unitPrice: clean(match[7]),
//       grossTotal: clean(match[8])
//     }));
  
//     const netTotal = clean(text.match(/Gesamtpreis Netto\s+([\d.,]+ €)/)?.[1]);
//     const gst19 = clean(text.match(/MwSt. 19,00%\s+([\d.,]+ €)/)?.[1]);
//     const gst7 = clean(text.match(/MwSt. 7,00%\s+([\d.,]+ €)/)?.[1]);
//     const grossTotal = clean(text.match(/Gesamtpreis Brutto\s+([\d.,]+ €)/)?.[1]);
  
//     return {
//       invoiceNumber,
//       orderNumber,
//       invoiceDate,
//       customer: {
//         name: customerName,
//         address: customerAddress
//       },
//       items,
//       totals: {
//         netTotal,
//         gst19,
//         gst7,
//         grossTotal
//       }
//     };
//   }
  
//   module.exports = {parseInvoiceData};

function extractItems(text) {
    // Matches table rows with potential multiline item names.
    const regex = /(\d+)\s+(\d+)\s*(Stück|Stk)\s*([A-Z0-9-]+)\s+([\s\S]+?)\s+([\d.,]+)\s+(\d+%)\s+([\d.,]+)\s+([\d.,]+)/g;
    const items = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      items.push({
        position: parseInt(match[1], 10),
        quantity: match[2] + ' ' + match[3],
        articleNumber: match[4].trim(),
        name: match[5].replace(/\s+/g, ' ').trim(),
        netTotal: match[6].trim(),
        mwst: match[7].trim(),
        unitPrice: match[8].trim(),
        grossTotal: match[9].trim()
      });
    }
    return items;
  }
  


function parseInvoiceData(text) {
    const clean = s => s?.replace(/\s+/g, ' ').trim() || null;
  
    const invoiceNumber = clean(text.match(/Rechnungs Nr:\n([A-Z0-9]+)/)?.[1]);
    const orderNumber = clean(text.match(/Auftragsnummer\n([A-Z0-9]+)/)?.[1]);
    const invoiceDate = clean(text.match(/Rechnungs Datum\s+([0-9.]+)/)?.[1]);
    const customerMatch = text.match(/Lieferanschrift:\nRechnung\n([^]+?)GLN:/);
    const customerName = customerMatch ? clean(customerMatch[1].split('\n')[0]) : null;
    const customerAddress = customerMatch ? clean(
      customerMatch[1].split('\n').slice(1).join(', ')
    ) : null;
  
    const items = extractItems(text);
  
    const netTotal = clean(text.match(/Gesamtpreis Netto\s+([\d.,]+ €)/)?.[1]);
    const gst19 = clean(text.match(/MwSt. 19,00%\s+([\d.,]+ €)/)?.[1]);
    const gst7 = clean(text.match(/MwSt. 7,00%\s+([\d.,]+ €)/)?.[1]);
    const grossTotal = clean(text.match(/Gesamtpreis Brutto\s+([\d.,]+ €)/)?.[1]);
  
    return {
      invoiceNumber,
      orderNumber,
      invoiceDate,
      customer: {
        name: customerName,
        address: customerAddress
      },
      items,
      totals: {
        netTotal,
        gst19,
        gst7,
        grossTotal
      }
    };
  }
  
  module.exports = { parseInvoiceData };
  