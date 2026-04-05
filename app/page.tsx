'use client'

import Link from 'next/link'
import { ArrowRight, Leaf, Sprout, Flame, CalendarDays, Brain } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-background via-background to-background/95 text-foreground overflow-hidden">

            {/* Dynamic Background Elements */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-10 left-10 w-64 h-64 bg-rose-400/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute top-40 right-20 w-80 h-80 bg-fuchsia-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
                <div className="absolute bottom-20 left-1/3 w-96 h-96 bg-pink-400/20 rounded-full blur-3xl animate-pulse delay-[2000ms]"></div>

                {/* Floating Flowers */}
                <div className="absolute top-1/4 left-1/4 text-4xl opacity-50 animate-[float-around_8s_ease-in-out_infinite]">🌸</div>
                <div className="absolute top-1/3 right-1/4 text-3xl opacity-40 animate-[float-around_6s_ease-in-out_infinite_reverse]">🌺</div>
                <div className="absolute bottom-1/4 right-1/3 text-5xl opacity-40 animate-[float-around_10s_ease-in-out_infinite]">🌷</div>
                <div className="absolute top-2/3 left-1/5 text-3xl opacity-50 animate-[float-around_7s_ease-in-out_infinite]">🌼</div>
                <div className="absolute top-10 right-1/3 text-2xl opacity-60 animate-[float-around_9s_ease-in-out_infinite]">🌹</div>
            </div>

            <div className="max-w-5xl mx-auto px-4 py-12 relative z-10 flex flex-col items-center">

                {/* Navigation / Header */}
                <nav className="w-full flex justify-center mb-16">
                    <div className="flex items-center gap-2 bg-white/40 border border-pink-200/50 px-6 py-3 rounded-full backdrop-blur-md shadow-lg shadow-rose-200/20">
                        <span className="text-xl">🌸</span>
                        <span className="font-bold tracking-wide text-lg bg-clip-text text-transparent bg-gradient-to-r from-rose-500 to-pink-500">
                            Focus Garden
                        </span>
                    </div>
                </nav>

                {/* Hero Section */}
                <section className="text-center mb-24 max-w-3xl">
                    <div className="inline-block mb-6 relative">
                        <span className="text-8xl animate-[float-around_4s_ease-in-out_infinite] inline-block">🌺</span>
                        <div className="absolute -inset-4 bg-rose-400/30 blur-xl rounded-full -z-10 animate-pulse"></div>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight text-slate-800 dark:text-white">
                        Grow Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500">Garden</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-300 mb-10 leading-relaxed font-light">
                        A beautiful floral productivity experience designed to help you build consistency, avoid distractions, and cultivate a garden of focused achievements.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link href="/focus">
                            <Button size="lg" className="h-14 px-8 text-lg font-semibold rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white shadow-xl shadow-rose-500/30 hover:scale-105 transition-all duration-300 w-full sm:w-auto">
                                Step Into The Garden <ArrowRight className="ml-2 w-5 h-5" />
                            </Button>
                        </Link>
                    </div>
                </section>

                {/* Rules & Features Section */}
                <section className="w-full">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4 text-slate-800 dark:text-white">How It Blooms</h2>
                        <p className="text-slate-500 dark:text-slate-400">The mechanics of growing your focus</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                        {/* Rule 1 */}
                        <div className="bg-white/40 dark:bg-white/5 border border-pink-200/50 dark:border-pink-500/20 rounded-3xl p-6 backdrop-blur-xl hover:-translate-y-2 transition-transform duration-300 shadow-xl shadow-pink-500/5">
                            <div className="w-12 h-12 bg-rose-100 dark:bg-rose-500/20 rounded-2xl flex items-center justify-center mb-6 text-2xl">
                                🌱
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-800 dark:text-white">Plant Your Seeds</h3>
                            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                                Start a focus timer (25 to 50 minutes). As the time ticks down, your tiny seed begins to grow into a beautiful flower.
                            </p>
                        </div>

                        {/* Rule 2 */}
                        <div className="bg-white/40 dark:bg-white/5 border border-orange-200/50 dark:border-orange-500/20 rounded-3xl p-6 backdrop-blur-xl hover:-translate-y-2 transition-transform duration-300 shadow-xl shadow-orange-500/5">
                            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-500/20 rounded-2xl flex items-center justify-center mb-6 text-2xl">
                                🔥
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-800 dark:text-white">Keep It Alive</h3>
                            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                                Consistency is key. Focus every day to keep your streak alive. The longer your streak, the more your garden thrives.
                            </p>
                        </div>

                        {/* Rule 3 */}
                        <div className="bg-white/40 dark:bg-white/5 border border-purple-200/50 dark:border-purple-500/20 rounded-3xl p-6 backdrop-blur-xl hover:-translate-y-2 transition-transform duration-300 shadow-xl shadow-purple-500/5">
                            <div className="w-12 h-12 bg-fuchsia-100 dark:bg-fuchsia-500/20 rounded-2xl flex items-center justify-center mb-6 text-2xl">
                                💐
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-800 dark:text-white">Cultivate The Garden</h3>
                            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                                Every successful day adds a new bloom to your historical garden grid. More sessions equal a larger, more vibrant flower.
                            </p>
                        </div>

                        {/* Rule 4 */}
                        <div className="bg-white/40 dark:bg-white/5 border border-blue-200/50 dark:border-blue-500/20 rounded-3xl p-6 backdrop-blur-xl hover:-translate-y-2 transition-transform duration-300 shadow-xl shadow-blue-500/5">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-500/20 rounded-2xl flex items-center justify-center mb-6 text-2xl">
                                ✨
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-800 dark:text-white">AI Inspiration</h3>
                            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                                Feeling burnt out? Ask our AI for an instant, tailored motivational boost right before you start your session.
                            </p>
                        </div>

                    </div>
                </section>

            </div>
        </div>
    )
}
