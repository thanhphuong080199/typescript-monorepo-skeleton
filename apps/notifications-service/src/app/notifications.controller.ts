import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { EVENTS, type ApplicationSubmittedEvent } from '@org/contracts';

// Stateless event consumer — no DB. In a real system this would call an email
// provider; the skeleton just logs so the pub/sub flow is observable.
@Controller()
export class NotificationsController {
  private readonly logger = new Logger(NotificationsController.name);

  @EventPattern(EVENTS.applicationSubmitted)
  handleApplicationSubmitted(
    @Payload() event: ApplicationSubmittedEvent,
  ): void {
    this.logger.log(
      `📧 Email sent to ${event.candidateEmail}: your application for ` +
        `"${event.jobTitle}" (application ${event.applicationId}) was received.`,
    );
  }
}
