import { Link } from 'react-router';
import chevronIcon from '../../../assets/queue/chevron-right.svg';
import { ROUTES } from '../../../routes';

interface RegisterBannerProps {
  /** Where the arrow leads. Defaults to the public Queue. */
  queueTo?: string;
}

/** "Relief Distribution is Now Ready / Register Now" banner (Figma 1907:22111), before households register. */
export function RegisterBanner({ queueTo = ROUTES.queue }: RegisterBannerProps) {
  return (
    <section
      aria-label="Relief distribution registration"
      className="flex h-weather items-center overflow-hidden rounded-card bg-white font-display shadow-card"
    >
      <h2 className="ml-16.5 w-145.75 shrink-0 text-right text-register font-bold text-black">
        Relief Distribution is Now Ready
      </h2>
      <span aria-hidden className="ml-10.5 h-34.75 w-1.75 shrink-0 rounded-card bg-navy" />
      <p className="ml-7 flex-1 text-register text-queue-muted">
        Register
        <br />
        Now
      </p>
      <Link to={queueTo} aria-label="Register for relief goods" className="flex h-full w-queue-link shrink-0 items-center justify-center bg-navy hover:brightness-125">
        <img src={chevronIcon} alt="" className="h-13 w-8" />
      </Link>
    </section>
  );
}
