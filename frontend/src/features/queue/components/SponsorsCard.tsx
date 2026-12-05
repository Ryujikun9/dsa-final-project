import dswdLogo from '../../../assets/queue/sponsor-dswd.png';
import prevIcon from '../../../assets/queue/sponsor-prev.svg';
import nextIcon from '../../../assets/queue/sponsor-next.svg';

/** "SPONSORS" card. The arrows are shown but do nothing yet (flow: sponsor arrows unconnected). */
export function SponsorsCard() {
  return (
    <section
      aria-labelledby="sponsors-title"
      className="relative flex h-sponsors-h w-full flex-col items-center rounded-queue bg-white pt-10 shadow-queue"
    >
      <h2 id="sponsors-title" className="text-headline font-bold text-black">
        SPONSORS
      </h2>
      <img src={dswdLogo} alt="Department of Social Welfare and Development" className="mt-9 h-29 w-sponsor-logo" />
      <p className="mt-8 text-xl text-black">Thank you for your service!</p>
      <img src={prevIcon} alt="" className="absolute top-32.5 left-6.25 size-9.25" />
      <img src={nextIcon} alt="" className="absolute top-32.5 right-6.25 size-9.25" />
    </section>
  );
}
