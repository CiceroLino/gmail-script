// const BATCH_SIZE = 500;
// const DELAY_MS = 500;

function listSubjectsAndSenders(query = 'category:promotions is:unread') {
  Logger.log(`\n📌 Iniciando varredura para: "${query}"`);

  const threads = GmailApp.search(query);
  const totalThreads = threads.length;
  Logger.log(`📬 Total de threads encontradas: ${totalThreads}`);

  const uniquePairs = new Set();
  let processed = 0;

  for (let i = 0; i < totalThreads; i += BATCH_SIZE) {
    const batch = threads.slice(i, i + BATCH_SIZE);

    batch.forEach(thread => {
      const messages = thread.getMessages();

      messages.forEach(msg => {
        const subject = msg.getSubject();
        const sender = msg.getFrom();

        const emailMatch = sender.match(/<(.+?)>/);
        const email = emailMatch ? emailMatch[1] : sender;

        const key = `subject:"${subject}" from:${email}`;
        uniquePairs.add(key);
      });
    });

    processed += batch.length;
    logProgress(processed, totalThreads);
    Utilities.sleep(DELAY_MS);
  }

  Logger.log(`\n✅ Concluído! Pares únicos encontrados:\n`);
  Array.from(uniquePairs).forEach(pair => Logger.log(pair));
}

function logProgress(current, total) {
  const percent = ((current / total) * 100).toFixed(1);
  Logger.log(`➡️ Processados ${current}/${total} threads (${percent}%)`);
}
