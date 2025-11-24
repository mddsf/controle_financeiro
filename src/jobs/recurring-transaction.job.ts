import { RecurringService } from '../modules/recurring/recurring.service.js';
import { logger } from '../shared/utils/logger.js';

const recurringService = new RecurringService();

export async function processRecurringTransactions(): Promise<void> {
  try {
    logger.info('Starting recurring transaction job...');
    const today = new Date().getDate();
    const recurrings = await recurringService.getActiveRecurringsForDay(today);

    logger.info(`Found ${recurrings.length} recurring transactions due today.`);

    // Note: In a full implementation, you would create actual transactions here
    // For now, we just log the reminder
    for (const recurring of recurrings) {
      logger.info(`Reminder: ${recurring.name} (${recurring.amount}) is due today in workspace ${recurring.workspace.name}`);
    }

    logger.info('Recurring transaction job completed.');
  } catch (error) {
    logger.error('Error in recurring transaction job:', error);
    throw error;
  }
}
