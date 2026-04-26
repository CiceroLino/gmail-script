const BATCH_SIZE = 100;
const DELAY_MS = 500;

function listUniqueEmailSenders(query = 'category:updates is:unread') {
  Logger.log(`\n📌 Iniciando varredura para: "${query}"`);

  const threads = GmailApp.search(query);
  const totalThreads = threads.length;
  Logger.log(`📬 Total de threads encontradas: ${totalThreads}`);

  const uniqueEmails = new Set();
  let processed = 0;

  for (let i = 0; i < totalThreads; i += BATCH_SIZE) {
    const batch = threads.slice(i, i + BATCH_SIZE);

    batch.forEach(thread => {
      const messages = thread.getMessages();

      messages.forEach(msg => {
        const sender = msg.getFrom();
        
        const match = sender.match(/<(.+?)>/);
        const email = match ? match[1].trim() : sender.trim();

        if (email) {
          uniqueEmails.add(email);
        }
      });
    });

    processed += batch.length;
    logProgress(processed, totalThreads);
    Utilities.sleep(DELAY_MS);
  }

  Logger.log(`\n✅ Concluído! E-mails únicos encontrados:\n`);
  Array.from(uniqueEmails).forEach(email => Logger.log(`from:${email}`));
}


function logProgress(current, total) {
  const percent = ((current / total) * 100).toFixed(1);
  Logger.log(`➡️ Processados ${current}/${total} threads (${percent}%)`);
}

function deleteJobAlertEmailsSafe() {
  const queries = [
    'category:updates is:unread',
];


  const BATCH_SIZE = 100;

  queries.forEach(query => {
    Logger.log(`\n🔍 Iniciando a exclusão para: "${query}"`);
    
    let totalDeleted = 0;
    let start = 0;

    const allThreads = GmailApp.search(query);
    const totalToDelete = allThreads.length;

    Logger.log(`📦 Total de e-mails encontrados: ${totalToDelete}`);

    while (start < totalToDelete) {
      try {
        const threads = GmailApp.search(query, start, BATCH_SIZE);
        if (threads.length === 0) break;

        threads.forEach(thread => thread.moveToTrash());
        totalDeleted += threads.length;
        start += BATCH_SIZE;

        const remaining = totalToDelete - totalDeleted;
        const progress = ((totalDeleted / totalToDelete) * 100).toFixed(1);

        Logger.log(`✅ ${totalDeleted}/${totalToDelete} apagados (${progress}%) | Restando: ${remaining}`);
        
        Utilities.sleep(1000); // Delay para evitar limites

      } catch (e) {
        Logger.log(`❌ Erro ao processar lote: ${e}`);
        break;
      }
    }

    Logger.log(`🏁 Finalizado: ${totalDeleted} e-mails movidos para a lixeira para: "${query}"`);
  });
}
