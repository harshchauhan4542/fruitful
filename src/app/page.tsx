import Link from "next/link";
import { Fragment } from "react";
import { FruitPile } from "@/components/home/FruitPile";
import { Blob, Dot, Leaf } from "@/components/ui/Decor";
import { FruitConveyor } from "@/components/home/FruitConveyor";
import { FruitOfTheDay } from "@/components/home/FruitOfTheDay";
import { references } from "@/lib/data";
import { mailto } from "@/lib/site";

export default function Home() {
  const who = references["who-healthy-diet"];
  return (
    <>
      {/* Hero: headline and a pile of real fruit */}
      <section className="relative isolate overflow-hidden" aria-labelledby="hero-h">
        <Blob variant={1} color="var(--parchment)" className="absolute -left-40 top-24 -z-10 h-[30rem] w-[36rem] opacity-80" />
        <div className="mx-auto max-w-[80rem] px-5 md:px-10 pt-10 md:pt-16 pb-16 grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full bg-sun-tint px-4 py-1.5 text-sm font-semibold text-sun">
              <Leaf className="w-4 text-[#7da84a]" />
              Free to use, no ads, no sign-up
            </p>
            <h1 id="hero-h" className="display-xl word-rise mt-6 text-[clamp(3rem,6.6vw,6rem)] text-forest" aria-label="Discover the Goodness in Every Fruit.">
              {"Discover the Goodness in Every Fruit.".split(" ").map((w, i) => (
                <Fragment key={i}>
                  <span aria-hidden style={{ "--w": i } as React.CSSProperties}>
                    {w}
                  </span>{" "}
                </Fragment>
              ))}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-ink-2 max-w-[34rem]">
              Real nutrition numbers for 30 fruits from around the world, explained in plain words: what each one is good for, how they compare, and
              what to eat instead of a packet of biscuits.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/fruits" className="btn btn-primary">
                Explore fruits
              </Link>
              <Link href="/snacks" className="btn btn-ghost">
                Find healthier snacks
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <FruitPile />
          </div>
        </div>
      </section>

      {/* Why this site exists */}
      <section className="relative isolate" aria-labelledby="why-h">
        <div className="mx-auto max-w-[80rem] px-5 md:px-10">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-mist px-6 py-12 md:px-14 md:py-16">
            <Blob variant={2} color="rgba(255,255,255,0.04)" className="absolute -right-20 -bottom-24 -z-0 h-80 w-[28rem]" />
            <Leaf className="absolute right-10 top-8 w-10 text-sage rotate-12 float-slow" />
            <Dot className="absolute right-28 top-24 h-2.5 w-2.5 bg-sun" />
            <div className="relative grid gap-12 lg:grid-cols-12 lg:gap-16">
              <figure className="lg:col-span-7" data-reveal="rise">
                <blockquote className="display text-[clamp(1.9rem,3.6vw,3.1rem)] leading-[1.12] text-forest" style={{ fontStyle: "italic" }}>
                  &ldquo;Fruit isn&rsquo;t a diet, and it isn&rsquo;t a cure. It&rsquo;s a small daily habit, a piece or two a day, that quietly adds up to a
                  healthier life.&rdquo;
                </blockquote>
                <figcaption className="mt-6 text-ink-2">The idea behind Fruitful</figcaption>
              </figure>
              <div className="lg:col-span-5" data-reveal="rise" style={{ "--i": 1 } as React.CSSProperties}>
                <h2 id="why-h" className="display text-2xl text-forest">Why I built Fruitful</h2>
                <div className="mt-3 grid gap-4 text-[1.0625rem] leading-relaxed text-ink-2">
                  <p>
                    The simplest health habit I know is eating more fruit. Yet most of what you find online is either a sales pitch or a spreadsheet, and
                    neither helps when you are standing in a market or reaching for a packet of biscuits.
                  </p>
                  <p>
                    So I gathered the real numbers from public food databases, graded every health claim by the strength of its evidence, and turned it
                    into something you can use: which fruit fits your goal, what to swap your snacks for, and what is in season where you live.
                  </p>
                  <p>
                    The World Health Organization advises adults to eat at least 400 g of fruit and vegetables a day, about five portions.{" "}
                    <a className="link" href={who.url} target="_blank" rel="noopener noreferrer">
                      Read the WHO guidance
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Every fruit, on a slow conveyor */}
      <div className="mt-20 md:mt-28">
        <FruitConveyor />
      </div>

      {/* Fruit of the day */}
      <section className="mx-auto max-w-[80rem] px-5 md:px-10 pt-16 pb-20 md:pt-24 md:pb-28" aria-label="Fruit of the day">
        <FruitOfTheDay />
      </section>
      {/* Reach out */}
      <section className="mx-auto max-w-[80rem] px-5 md:px-10 pb-8" aria-labelledby="reach-h">
        <div className="relative isolate overflow-hidden rounded-[2.5rem] border border-rule bg-mist px-6 py-10 md:px-14 md:py-12" data-reveal="rise">
          <Blob variant={0} color="rgba(95,208,138,0.10)" className="absolute -right-16 -top-20 -z-10 h-72 w-96" />
          <Leaf className="absolute right-12 bottom-8 w-10 text-sage -rotate-12 float-slow" />
          <div className="grid items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <h2 id="reach-h" className="display text-[clamp(1.8rem,3.4vw,2.6rem)] text-forest">Liked it? Want something changed?</h2>
              <p className="mt-3 text-lg text-ink-2 max-w-2xl">
                Fruitful is a side project and it gets better with feedback. Tell me what you liked, what you would improve, or which fruit you want added next.
              </p>
            </div>
            <div className="md:col-span-4 flex flex-wrap gap-3 md:justify-end">
              <Link href="/contact" className="btn btn-primary">
                Get in touch
              </Link>
              <a href={mailto("I like Fruitful")} className="btn btn-ghost">
                Send a quick thanks
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
