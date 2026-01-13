import { BenefitCardService } from '../modules/benefit-card/benefit-card.service.js';
import { logger } from '../shared/utils/logger.js';

const benefitCardService = new BenefitCardService();

export async function processBenefitCardRecharges(): Promise<number> {
  try {
    logger.info('Starting benefit card recharge job...');
    const count = await benefitCardService.processAutomaticRecharges();
    logger.info(`Benefit card recharge job completed. ${count} cards recharged.`);
    return count;
  } catch (error) {
    logger.error('Error in benefit card recharge job:', error);
    throw error;
  }
}
