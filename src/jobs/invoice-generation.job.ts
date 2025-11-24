import { prisma } from '../config/database.js';
import { InvoiceService } from '../modules/invoice/invoice.service.js';
import { logger } from '../shared/utils/logger.js';

const invoiceService = new InvoiceService();

export async function processInvoiceClosing(): Promise<number> {
  try {
    logger.info('Starting invoice closing job...');
    const today = new Date().getDate();

    // Find all credit cards with closing day = today
    const creditCards = await prisma.creditCard.findMany({
      where: {
        closingDay: today,
        isActive: true,
      },
      include: {
        invoices: {
          where: {
            status: 'OPEN',
          },
          orderBy: {
            referenceDate: 'desc',
          },
          take: 1,
        },
      },
    });

    let closedCount = 0;

    for (const card of creditCards) {
      const openInvoice = card.invoices[0];
      if (openInvoice) {
        await invoiceService.closeInvoice(openInvoice.id);
        closedCount++;
        logger.info(`Closed invoice ${openInvoice.id} for card ${card.name}`);
      }
    }

    logger.info(`Invoice closing job completed. ${closedCount} invoices closed.`);
    return closedCount;
  } catch (error) {
    logger.error('Error in invoice closing job:', error);
    throw error;
  }
}

export async function processOverdueInvoices(): Promise<void> {
  try {
    logger.info('Starting overdue invoice check job...');
    await invoiceService.markOverdueInvoices();
    logger.info('Overdue invoice check job completed.');
  } catch (error) {
    logger.error('Error in overdue invoice check job:', error);
    throw error;
  }
}

export async function processOverdueInstallments(): Promise<number> {
  try {
    logger.info('Starting overdue installments check job...');
    const now = new Date();

    const result = await prisma.installment.updateMany({
      where: {
        dueDate: { lt: now },
        status: 'PENDING',
      },
      data: {
        status: 'OVERDUE',
      },
    });

    logger.info(`Overdue installments check job completed. ${result.count} installments marked as overdue.`);
    return result.count;
  } catch (error) {
    logger.error('Error in overdue installments check job:', error);
    throw error;
  }
}
