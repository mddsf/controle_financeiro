import cron from 'node-cron';
import { processBenefitCardRecharges } from './benefit-card-recharge.job.js';
import { processRecurringTransactions } from './recurring-transaction.job.js';
import { processInvoiceClosing, processOverdueInvoices, processOverdueInstallments } from './invoice-generation.job.js';
import { logger } from '../shared/utils/logger.js';

export function initCronJobs(): void {
  // Benefit card recharge - Daily at 00:05
  cron.schedule('5 0 * * *', async () => {
    try {
      await processBenefitCardRecharges();
    } catch (error) {
      logger.error('Cron job error (benefit card recharge):', error);
    }
  });

  // Invoice closing - Daily at 00:10
  cron.schedule('10 0 * * *', async () => {
    try {
      await processInvoiceClosing();
    } catch (error) {
      logger.error('Cron job error (invoice closing):', error);
    }
  });

  // Overdue verification - Daily at 08:00
  cron.schedule('0 8 * * *', async () => {
    try {
      await processOverdueInvoices();
      await processOverdueInstallments();
    } catch (error) {
      logger.error('Cron job error (overdue verification):', error);
    }
  });

  // Recurring transaction reminders - Daily at 09:00
  cron.schedule('0 9 * * *', async () => {
    try {
      await processRecurringTransactions();
    } catch (error) {
      logger.error('Cron job error (recurring transactions):', error);
    }
  });

  logger.info('Cron jobs scheduled successfully');
}
