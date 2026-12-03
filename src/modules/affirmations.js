import gsap from 'gsap';
import { motionState } from './motion.js';

export const affirmations = [
  { text: 'I am loved with an everlasting love.', ref: 'Jeremiah 31:3' },
  { text: 'I am fearfully and wonderfully made.', ref: 'Psalm 139:14' },
  { text: 'I can do all things through Christ who strengthens me.', ref: 'Philippians 4:13' },
  { text: 'God has given me a spirit of power, love, and a sound mind.', ref: '2 Timothy 1:7' },
  { text: 'I am a new creation in Christ.', ref: '2 Corinthians 5:17' },
  { text: 'The Lord is my shepherd; I lack nothing.', ref: 'Psalm 23:1' },
  { text: 'I am forgiven, and I walk in grace.', ref: 'Ephesians 1:7' },
  { text: "I am God's handiwork, created for good works.", ref: 'Ephesians 2:10' },
  { text: "God's plans for me are for good, to give me hope and a future.", ref: 'Jeremiah 29:11' },
  { text: 'I am strong and courageous, for God is with me wherever I go.', ref: 'Joshua 1:9' },
  { text: 'Nothing can separate me from the love of God.', ref: 'Romans 8:38-39' },
  { text: 'His grace is sufficient for me.', ref: '2 Corinthians 12:9' },
  { text: 'I trust in the Lord with all my heart.', ref: 'Proverbs 3:5-6' },
  { text: 'The peace of God guards my heart and mind.', ref: 'Philippians 4:7' },
  { text: 'I am more than a conqueror through Him who loved me.', ref: 'Romans 8:37' },
  { text: 'I am chosen, called, and belong to God.', ref: '1 Peter 2:9' },
  { text: "God supplies all my needs according to His riches in glory.", ref: 'Philippians 4:19' },
  { text: 'I wait on the Lord, and my strength is renewed.', ref: 'Isaiah 40:31' },
  { text: 'I am a child of God.', ref: 'John 1:12' },
  { text: 'I am still, and I know that He is God.', ref: 'Psalm 46:10' },
  { text: 'No weapon formed against me will prosper.', ref: 'Isaiah 54:17' },
  { text: 'The joy of the Lord is my strength.', ref: 'Nehemiah 8:10' },
  { text: 'I am the light of the world.', ref: 'Matthew 5:14' },
  { text: 'I cast all my anxiety on Him, because He cares for me.', ref: '1 Peter 5:7' },
  { text: 'God is my refuge and strength, an ever-present help.', ref: 'Psalm 46:1' },
  { text: 'I seek first His kingdom, and everything I need is added to me.', ref: 'Matthew 6:33' },
  { text: 'With God, all things are possible.', ref: 'Matthew 19:26' },
  { text: 'The Lord goes before me and will never leave me.', ref: 'Deuteronomy 31:8' },
  { text: 'I am blessed to be a blessing to others.', ref: 'Genesis 12:2' },
  { text: 'I love because He first loved me.', ref: '1 John 4:19' },
];

export function startAffirmationLoop({ textEl, refEl }, { onReveal } = {}) {
  let index = 0;
  let stopped = false;
  let currentTimeline = null;

  function cycle() {
    if (stopped) return;
    const reduced = motionState.reduced;

    const { text, ref } = affirmations[index % affirmations.length];
    index += 1;
    textEl.textContent = text;
    refEl.textContent = ref;
    gsap.set([textEl, refEl], { opacity: 0, y: reduced ? 0 : 18 });

    const inDuration = reduced ? 0.5 : 1.7;
    const holdDuration = reduced ? 3 : 4.6;
    const outDuration = reduced ? 0.5 : 1.5;
    const gap = reduced ? 0.4 : 0.7;

    currentTimeline = gsap.timeline({
      onComplete: () => {
        if (!stopped) gsap.delayedCall(gap, cycle);
      },
    });

    currentTimeline.to(textEl, {
      opacity: 1,
      y: 0,
      duration: inDuration,
      ease: 'power2.out',
      onComplete: () => onReveal?.(),
    });
    currentTimeline.to(refEl, { opacity: 1, y: 0, duration: inDuration, ease: 'power2.out' }, '<');
    currentTimeline.to([textEl, refEl], {}, `+=${holdDuration}`);
    currentTimeline.to([textEl, refEl], {
      opacity: 0,
      y: reduced ? 0 : -18,
      duration: outDuration,
      ease: 'power2.in',
    });
  }

  cycle();

  return {
    stop() {
      stopped = true;
      currentTimeline?.kill();
      gsap.killTweensOf([textEl, refEl]);
    },
  };
}
