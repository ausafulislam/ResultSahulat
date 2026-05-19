'use client';

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import Icon from '@/lib/icons';
import { getSiteConfig } from '@/lib/config';
import JsonLd from '@/components/JsonLd';

export default function Home() {
  const carouselApi = useRef<any>(null);
  const guideCarouselApi = useRef<any>(null);
  const [heroYear, setHeroYear] = useState(new Date().getFullYear());
  const [heroAvailable, setHeroAvailable] = useState(true);

  useEffect(() => {
    getSiteConfig().then(cfg => {
      setHeroYear(cfg.resultsAvailable ? cfg.currentYear : cfg.previousYear);
      setHeroAvailable(cfg.resultsAvailable);
    });
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="mt-[98px] min-h-[calc(100vh-98px)] flex items-center justify-center px-5 sm:px-8 lg:px-5 py-10 sm:py-16 lg:py-20 bg-background relative overflow-hidden">
        <div className="max-w-[1200px] w-full grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-[60px] items-center relative z-10">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-secondary-background rounded-base text-xs sm:text-sm font-base text-foreground mb-4 sm:mb-7 border-2 border-border shadow-shadow flex-nowrap justify-center">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-success rounded-base flex-shrink-0" />
              <span>{heroYear} Results Available</span>
            </div>
            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-heading leading-[1.15] mb-4 sm:mb-6 text-foreground">
              Find Your <span className="text-main">Board Results</span> Instantly
            </h1>
            <p className="text-foreground/70 text-sm sm:text-base lg:text-lg max-w-[520px] mb-6 sm:mb-8 leading-relaxed mx-auto lg:mx-0 font-base">
              Access your academic results from <strong className="text-main font-heading">BSEK &amp; BIEK</strong> boards. Search by roll number, name, or institute code and get verified results in seconds.
            </p>
            <div className="flex flex-row gap-3 sm:gap-4 mb-8 sm:mb-10 items-center justify-center lg:justify-start">
              <Link href="#classSection" className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 sm:gap-2.5 px-4 sm:px-8 py-3 sm:py-4 bg-main text-main-foreground rounded-base font-base text-sm sm:text-base no-underline border-2 border-border shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none">
                <Icon name="search" className="text-base sm:text-xl" /> Search Results
              </Link>
              <Link href="#about" className="hidden sm:inline-flex items-center justify-center gap-2 sm:gap-2.5 px-4 sm:px-8 py-3 sm:py-4 bg-secondary-background text-foreground rounded-base font-base text-sm sm:text-base no-underline border-2 border-border shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none">
                <Icon name="info" className="text-base sm:text-xl" /> How It Works
              </Link>
            </div>
            <div className="flex gap-5 sm:gap-8 flex-wrap justify-center lg:justify-start">
              <div className="flex items-center gap-2 text-foreground/60 text-sm sm:text-base font-base">
                <Icon name="shieldCheck" className="text-xl text-main" />
                <span>Official Data</span>
              </div>
              <div className="flex items-center gap-2 text-foreground/60 text-sm sm:text-base font-base">
                <Icon name="zap" className="text-xl text-main" />
                <span>Fast Search</span>
              </div>
              <div className="flex items-center gap-2 text-foreground/60 text-sm sm:text-base font-base">
                <Icon name="smartphone" className="text-xl text-main" />
                <span>Mobile Ready</span>
              </div>
            </div>
          </div>
          <div className="hidden lg:block relative h-[500px]">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] p-[35px] bg-secondary-background rounded-base z-10 border-2 border-border shadow-shadow">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-[55px] h-[55px] bg-main rounded-base flex items-center justify-center text-main-foreground text-2xl border-2 border-border"><Icon name="graduation" /></div>
                <div><span className="text-xs text-foreground/60 font-base uppercase tracking-wider">Search Results</span><span className="text-xl font-heading text-foreground block">Classes 9-12</span></div>
              </div>
              <div className="h-0.5 bg-border mb-6" />
              <div className="flex flex-col gap-3">
                {['Roll Number Search', 'By Name Search', 'Institute Search'].map((f, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-foreground/70 font-base"><Icon name="checkCircle" className="text-lg text-success" />{f}</div>
                ))}
              </div>
            </div>
            <div className="absolute top-[40px] right-[10px] flex items-center gap-3 px-5 py-4 bg-secondary-background rounded-base border-2 border-border shadow-shadow animate-[floatCard_4s_ease-in-out_infinite]">
              <div className="w-[40px] h-[40px] bg-main rounded-base flex items-center justify-center text-main-foreground text-xl border-2 border-border"><Icon name="fileText" /></div>
              <div><span className="font-heading text-foreground text-sm">BSEK Board</span><span className="text-xs text-foreground/50 font-base block">Secondary</span></div>
            </div>
            <div className="absolute bottom-[40px] right-[10px] flex items-center gap-3 px-5 py-4 bg-secondary-background rounded-base border-2 border-border shadow-shadow animate-[floatCard_4s_ease-in-out_infinite]" style={{ animationDelay: '2s' }}>
              <div className="w-[40px] h-[40px] bg-main rounded-base flex items-center justify-center text-main-foreground text-xl border-2 border-border"><Icon name="school" /></div>
              <div><span className="font-heading text-foreground text-sm">BIEK Board</span><span className="text-xs text-foreground/50 font-base block">Intermediate</span></div>
            </div>
            <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-[35px] flex items-center gap-2.5 px-5 py-3.5 bg-success text-main-foreground font-heading text-sm rounded-base border-2 border-border shadow-shadow z-20">
              <Icon name="badgeCheck" className="text-xl" /> Verified Results
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-16 sm:py-20 lg:py-24 px-5 sm:px-8 bg-secondary-background border-t-2 border-border">
        <div className="max-w-[1200px] mx-auto">
          <div className="lg:flex lg:items-start lg:gap-16 xl:gap-20">
            <div className="lg:w-[38%] text-center lg:text-left mb-8 lg:mb-0 lg:sticky lg:top-[100px]">
              <span className="inline-block px-4 py-1.5 bg-main text-main-foreground rounded-base text-xs font-heading uppercase tracking-wider mb-4 border-2 border-border shadow-shadow">About</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-heading mb-4 leading-tight">Why Choose <span className="text-main">ResultSahulat</span>?</h2>
              <p className="text-foreground/70 text-sm sm:text-base lg:text-lg leading-relaxed font-base mb-6">
                We provide a fast, reliable, and modern platform for students across Karachi to access their board examination results from BSEK and BIEK.
              </p>
              <div className="flex flex-wrap gap-3 justify-center lg:justify-start mb-6">
                <span className="px-3 py-1.5 bg-main text-main-foreground rounded-base text-xs font-heading border-2 border-border">4 Classes</span>
                <span className="px-3 py-1.5 bg-main text-main-foreground rounded-base text-xs font-heading border-2 border-border">2 Boards</span>
                <span className="px-3 py-1.5 bg-main text-main-foreground rounded-base text-xs font-heading border-2 border-border">Instant</span>
                <span className="px-3 py-1.5 bg-main text-main-foreground rounded-base text-xs font-heading border-2 border-border">Free</span>
              </div>
              <div className="hidden lg:flex items-center gap-3 text-foreground/50 text-xs font-base">
                <Icon name="chevronDown" className="text-xl animate-bounce" />
                <span>Explore features below</span>
              </div>
            </div>
            <div className="lg:w-[62%]">
              {/* Mobile carousel */}
              <div className="sm:hidden">
                <Carousel
                  opts={{ align: 'start', loop: true }}
                  plugins={[Autoplay({ delay: 2000 })]}
              setApi={(api) => { guideCarouselApi.current = api; }}
                >
                  <CarouselContent className="py-3">
                    {[
                      { icon: 'zap', title: 'Lightning Fast', desc: 'Get your results in seconds with our optimized search system and concurrent processing.', color: 'bg-main' },
                      { icon: 'shieldCheck', title: 'Verified Results', desc: 'Direct integration with official board APIs ensures you get accurate, up-to-date information.', color: 'bg-success' },
                      { icon: 'smartphone', title: 'Mobile Friendly', desc: 'Access your results from any device with our responsive, modern interface.', color: 'bg-main' },
                      { icon: 'cloudDownload', title: 'Easy Export', desc: 'Download your result cards as PDF with one click for offline access and sharing with your family.', color: 'bg-warning' },
                    ].map((f, i) => (
                  <CarouselItem key={i} className="basis-4/5 pl-4 cursor-pointer" onClick={() => guideCarouselApi.current?.scrollTo(i)}>
                        <Card className="p-5 border-2 border-border shadow-shadow bg-secondary-background gap-0">
                          <div className={`w-10 h-10 ${f.color} rounded-base flex items-center justify-center border-2 border-border mb-3`}>
                            <Icon name={f.icon} className="text-lg text-main-foreground" />
                          </div>
                          <h3 className="text-sm font-heading text-foreground mb-2">{f.title}</h3>
                          <p className="text-foreground/60 text-xs leading-relaxed font-base line-clamp-3">{f.desc}</p>
                        </Card>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                </Carousel>
              </div>
              {/* Desktop/tablet grid */}
              <div className="hidden sm:grid sm:grid-cols-2 gap-4 sm:gap-5 lg:gap-6">
                {[
                  { icon: 'zap', title: 'Lightning Fast', desc: 'Get your results in seconds with our optimized search system and concurrent processing.', color: 'bg-main' },
                  { icon: 'shieldCheck', title: 'Verified Results', desc: 'Direct integration with official board APIs ensures you get accurate, up-to-date information.', color: 'bg-success' },
                  { icon: 'smartphone', title: 'Mobile Friendly', desc: 'Access your results from any device with our responsive, modern interface.', color: 'bg-main' },
                  { icon: 'cloudDownload', title: 'Easy Export', desc: 'Download your result cards as PDF with just one click for offline access.', color: 'bg-warning' },
                ].map((f, i) => (
                  <Card key={i} className="p-5 sm:p-6 border-2 border-border shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none bg-secondary-background">
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 ${f.color} rounded-base flex items-center justify-center border-2 border-border mb-3`}>
                      <Icon name={f.icon} className="text-lg sm:text-xl text-main-foreground" />
                    </div>
                    <h3 className="text-sm sm:text-base font-heading text-foreground mb-2">{f.title}</h3>
                    <p className="text-foreground/60 text-xs sm:text-sm leading-relaxed font-base line-clamp-3">{f.desc}</p>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Class Cards */}
      <section id="classSection" className="py-16 sm:py-20 lg:py-24 px-5 sm:px-8 bg-background">
        <div className="text-center mb-10 lg:mb-14">
          <span className="inline-block px-4 py-1.5 bg-main text-main-foreground rounded-base text-xs font-heading uppercase tracking-wider mb-3 sm:mb-4 border-2 border-border shadow-shadow">Search</span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-heading mb-3 px-2">Choose Your <span className="text-main">Class Level</span></h2>
          <p className="text-foreground/60 text-sm sm:text-base lg:text-lg max-w-[600px] mx-auto leading-relaxed px-4 font-base">Select your class to begin searching for results. Each category supports multiple search options.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 max-w-[1200px] mx-auto px-0 sm:px-5">
          {[
            { num: 9, badge: 'BSEK', boardColor: 'bg-main', icon: 'graduation', desc: 'Matric Part I', features: ['Roll Number Search', 'Name Search', 'Institute Search'] },
            { num: 10, badge: 'BSEK', boardColor: 'bg-main', icon: 'book', desc: 'Matric (Secondary)', features: ['Roll Number Search', 'Name Search', 'Institute Search'] },
            { num: 11, badge: 'BIEK', boardColor: 'bg-success', icon: 'school', desc: 'First Year', features: ['Faculty Selection', 'Result Type Filter', 'All Faculties'] },
            { num: 12, badge: 'BIEK', boardColor: 'bg-success', icon: 'fileText', desc: 'Second Year', features: ['Faculty Selection', 'Result Type Filter', 'All Faculties'] },
          ].map((card) => (
            <Card key={card.num} className="overflow-hidden bg-secondary-background border-2 border-border shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none">
              <div className={`${card.boardColor} px-5 py-3 flex items-center justify-between border-b-2 border-border`}>
                <span className="text-main-foreground text-xs font-heading uppercase tracking-wider">{card.badge}</span>
                <span className="text-main-foreground text-3xl font-heading leading-none">{card.num}</span>
              </div>
              <CardContent className="p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-main rounded-base flex items-center justify-center text-main-foreground text-lg sm:text-xl border-2 border-border flex-shrink-0">
                    <Icon name={card.icon} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-heading text-foreground leading-tight">Class {card.num}</h3>
                    <p className="text-foreground/50 text-xs font-base">{card.desc}</p>
                  </div>
                </div>
                <ul className="list-none p-0 m-0 flex flex-col gap-1.5">
                  {card.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs sm:text-sm text-foreground font-base">
                      <Icon name="checkCircle" className="text-sm text-success flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/class${card.num}`}
                  className="mt-auto flex items-center justify-center gap-2 w-full py-3 px-5 text-sm text-main-foreground font-base no-underline rounded-base border-2 border-border shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none bg-main"
                >
                  Search Now <Icon name="arrowRight" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-16 sm:py-20 lg:py-24 px-5 sm:px-8 bg-secondary-background border-t-2 border-border">
        <div className="max-w-[1200px] mx-auto">
          <div className="text-center mb-10 lg:mb-14">
            <span className="inline-block px-4 py-1.5 bg-main text-main-foreground rounded-base text-xs font-heading uppercase tracking-wider mb-3 sm:mb-4 border-2 border-border shadow-shadow">Guide</span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-heading px-2">How It <span className="text-main">Works</span></h2>
            <p className="text-foreground/60 text-sm sm:text-base lg:text-lg max-w-[600px] mx-auto leading-relaxed px-4 mt-3 font-base">
              Follow these simple steps to access your board examination results quickly and easily.
            </p>
          </div>

          {/* Mobile carousel */}
          <div className="sm:hidden mb-10">
            <Carousel
              opts={{ align: 'start', loop: true }}
              plugins={[Autoplay({ delay: 2000 })]}
              setApi={(api) => { carouselApi.current = api; }}
            >
              <CarouselContent className="py-3">
                {[
                  { num: '01', icon: 'graduation', title: 'Select Class & Board', desc: 'Choose your class level from 9 to 12 and select the relevant board — BSEK for secondary or BIEK for intermediate examinations.' },
                  { num: '02', icon: 'search', title: 'Enter Search Details', desc: 'Search by roll number range, individual roll number, student name, or institute code. Select the examination year and optional filters like faculty or result type.' },
                  { num: '03', icon: 'fileText', title: 'Review Your Results', desc: 'Instantly view detailed results including subject-wise marks, pass/fail status, and grade. Switch between table view for bulk results or individual card view.' },
                  { num: '04', icon: 'printer', title: 'Download & Verify', desc: 'Download your result card as PDF with one click for offline access and printing. Always cross-check with your institute for official confirmation.' },
                ].map((step, i) => (
                  <CarouselItem key={i} className="basis-4/5 pl-4 cursor-pointer" onClick={() => carouselApi.current?.scrollTo(i)}>
                    <Card className="bg-secondary-background border-2 border-border shadow-shadow gap-0 p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-main rounded-base flex items-center justify-center text-main-foreground text-lg border-2 border-border">
                          <Icon name={step.icon} />
                        </div>
                        <span className="text-3xl font-heading text-main/20 leading-none">{step.num}</span>
                      </div>
                      <h3 className="text-sm font-heading text-foreground mb-2">{step.title}</h3>
                      <p className="text-foreground/60 text-xs leading-relaxed font-base line-clamp-3">{step.desc}</p>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          </div>
          {/* Desktop/tablet grid */}
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 mb-10 lg:mb-14">
            {[
              { num: '01', icon: 'graduation', title: 'Select Class & Board', desc: 'Choose your class level from 9 to 12 and select the relevant board — BSEK for secondary or BIEK for intermediate examinations.' },
              { num: '02', icon: 'search', title: 'Enter Search Details', desc: 'Search by roll number range, individual roll number, student name, or institute code. Select the examination year and optional filters like faculty or result type.' },
              { num: '03', icon: 'fileText', title: 'Review Your Results', desc: 'Instantly view detailed results including subject-wise marks, pass/fail status, and grade. Switch between table view for bulk results or individual card view.' },
              { num: '04', icon: 'printer', title: 'Download & Verify', desc: 'Download your result card as PDF with one click for offline access and printing. Always cross-check with your institute for official confirmation.' },
            ].map((step, i) => (
              <Card key={i} className="bg-secondary-background border-2 border-border shadow-shadow transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none">
                <CardContent className="p-6 sm:p-7 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 bg-main rounded-base flex items-center justify-center text-main-foreground text-xl border-2 border-border">
                      <Icon name={step.icon} />
                    </div>
                    <span className="text-4xl font-heading text-main/20 leading-none">{step.num}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-heading text-foreground leading-tight">{step.title}</h3>
                  <p className="text-foreground/60 text-xs sm:text-sm leading-relaxed font-base">{step.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Disclaimer */}
          <div className="max-w-[800px] mx-auto">
            <div className="p-5 sm:p-7 bg-warning border-2 border-border shadow-shadow rounded-base flex flex-col sm:flex-row items-start gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-main rounded-base flex items-center justify-center text-main-foreground text-xl sm:text-2xl border-2 border-border flex-shrink-0">
                <Icon name="info" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-heading text-foreground mb-2">Important Disclaimer</h3>
                <div className="text-foreground/70 text-xs sm:text-sm leading-relaxed font-base space-y-2">
                  <p>ResultSahulat uses official board data from BSEK and BIEK to provide you with fast and accessible results. While we strive for accuracy, we recommend that you always verify your results directly with your educational institution.</p>
                  <p className="flex items-start gap-2">
                    <Icon name="alert" className="text-base sm:text-lg text-danger flex-shrink-0 mt-0.5" />
                    <span><strong>We are not responsible</strong> for any discrepancies, errors, or issues related to your examination results. In case of any problem with your result, please contact your institute or the respective board directly for official clarification and resolution.</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 sm:py-20 lg:py-24 px-5 sm:px-8 bg-secondary-background border-t-2 border-border">
        <div className="max-w-[800px] mx-auto">
          <div className="text-center mb-10 lg:mb-14">
            <span className="inline-block px-4 py-1.5 bg-main text-main-foreground rounded-base text-xs font-heading uppercase tracking-wider mb-3 sm:mb-4 border-2 border-border shadow-shadow">FAQ</span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-heading mb-3 px-2">Frequently Asked <span className="text-main">Questions</span></h2>
            <p className="text-foreground/60 text-sm sm:text-base lg:text-lg max-w-[700px] mx-auto leading-relaxed px-4 font-base">
              Quick answers to the most common questions about using ResultSahulat.
            </p>
          </div>
          <div className="space-y-4">
            {[
              {
                q: "How can I check my board exam result on ResultSahulat?",
                a: "Select your class (9 to 12), choose a search type (roll number range, individual roll, name, or institute code), pick the examination year, and click 'Search Results'. Results appear in real-time as they are fetched.",
              },
              {
                q: "What boards does ResultSahulat support?",
                a: "ResultSahulat supports BSEK (Board of Secondary Education Karachi) for Classes 9 and 10, and BIEK (Board of Intermediate Education Karachi) for Classes 11 and 12.",
              },
              {
                q: "Can I search results by student name?",
                a: "Yes, you can search by student name for all classes. Select the 'By Name' search type and enter the full or partial name to filter results.",
              },
              {
                q: "Is there a limit on how many roll numbers I can search at once?",
                a: "You can search up to 10,000 roll numbers in a single range search. Results are streamed in real-time using concurrent processing for fast performance.",
              },
              {
                q: "Can I download or print my result?",
                a: "Yes. Individual result cards can be saved as PNG images or printed as PDF. Table views also support PDF export with full formatting.",
              },
              {
                q: "Can school and institute owners fetch results for multiple students at once?",
                a: "Yes. Enter a roll number range and get results for 20, 50, 100, or even 500 students in a single click. Each result includes marks, percentage, grade, and failed subjects — all fetched concurrently and ready in seconds.",
              },
              {
                q: "Can I search for my result if I don't have my roll number?",
                a: "Absolutely. Select the 'By Name' search type and enter your full or partial name to find your result instantly. This is perfect if you misplaced your roll number slip but still need to check your college or school result.",
              },
              {
                q: "Can I search results by institute code and download them as PDF?",
                a: "Yes, you can search by institute code to get all results for your institute at once. The entire result set can be downloaded as a formatted PDF with one click — complete with student names, father names, marks, percentages, and pass/fail status.",
              },
            ].map((faq, i) => (
              <details key={i} className="group bg-background border-2 border-border shadow-shadow rounded-base overflow-hidden cursor-pointer">
                <summary className="flex items-center justify-between gap-4 p-5 sm:p-6 text-sm sm:text-base font-heading text-foreground list-none transition-colors hover:bg-main/10">
                  <span className="pr-4">{faq.q}</span>
                  <Icon name="chevronDown" className="text-lg flex-shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <div className="p-5 sm:p-6 pt-0 border-t-2 border-border">
                  <p className="text-foreground/60 text-xs sm:text-sm leading-relaxed font-base">{faq.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "How can I check my board exam result on ResultSahulat?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Select your class (9 to 12), choose a search type (roll number range, individual roll, name, or institute code), pick the examination year, and click 'Search Results'. Results appear in real-time as they are fetched.",
            },
          },
          {
            "@type": "Question",
            name: "What boards does ResultSahulat support?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "ResultSahulat supports BSEK (Board of Secondary Education Karachi) for Classes 9 and 10, and BIEK (Board of Intermediate Education Karachi) for Classes 11 and 12.",
            },
          },
          {
            "@type": "Question",
            name: "Can I search results by student name?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes, you can search by student name for all classes. Select the 'By Name' search type and enter the full or partial name to filter results.",
            },
          },
          {
            "@type": "Question",
            name: "Is there a limit on how many roll numbers I can search at once?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "You can search up to 10,000 roll numbers in a single range search. Results are streamed in real-time using concurrent processing for fast performance.",
            },
          },
          {
            "@type": "Question",
            name: "Can I download or print my result?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Individual result cards can be saved as PNG images or printed as PDF. Table views also support PDF export with full formatting.",
            },
          },
          {
            "@type": "Question",
            name: "Can school and institute owners fetch results for multiple students at once?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Enter a roll number range and get results for 20, 50, 100, or even 500 students in a single click. Each result includes marks, percentage, grade, and failed subjects — all fetched concurrently and ready in seconds.",
            },
          },
          {
            "@type": "Question",
            name: "Can I search for my result if I don't have my roll number?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Absolutely. Select the 'By Name' search type and enter your full or partial name to find your result instantly. This is perfect if you misplaced your roll number slip but still need to check your college or school result.",
            },
          },
          {
            "@type": "Question",
            name: "Can I search results by institute code and download them as PDF?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes, you can search by institute code to get all results for your institute at once. The entire result set can be downloaded as a formatted PDF with one click — complete with student names, father names, marks, percentages, and pass/fail status.",
            },
          },
        ],
      }} />
    </>
  );
}
