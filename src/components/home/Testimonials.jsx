import { Pause, Play } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SectionHeading from '../SectionHeading'
import './testimonials.css'

const previewReviews = import.meta.env.DEV ? [
  { quote: 'Finally, a supplier who understands what a technician actually needs. Genuine boards and they arrive when promised.', name: 'Rohit Sharma', role: 'AC Technician · Jaipur' },
  { quote: 'Their team helped us identify a hard-to-find board for a washing machine. The right part arrived quickly and fit perfectly.', name: 'Amit Verma', role: 'Home Appliance Repair · Delhi' },
  { quote: 'Every board is properly packed and tested. We have been ordering from M.S. Enterprises for over four years now.', name: 'Sanjay Patel', role: 'Parts Wholesaler · Ahmedabad' },
  { quote: 'Quick responses, transparent pricing, and no surprises. They have earned our business every single time.', name: 'Priya Nair', role: 'Electronics Service · Kochi' },
  { quote: 'I only had a photo of the sticker on my AC. The team showed me which number to look for and helped me pick the fan blade.', name: 'Neha Rao', role: 'Homeowner · Pune' },
  { quote: 'Two drain motors looked almost identical. Checking the connector with the team saved me a second trip to the customer.', name: 'Imran Khan', role: 'Washing Machine Technician · Lucknow' },
  { quote: 'I can check stock from my phone while I’m at a job. That makes it easier to tell the customer when I can finish the repair.', name: 'Kavita Singh', role: 'Service Engineer · Noida' },
  { quote: 'The fridge door seal arrived without any folds. I left it flat overnight and fitted it the next morning.', name: 'Arun Menon', role: 'Refrigeration Technician · Bengaluru' },
  { quote: 'I searched for the model printed on our washing machine and found the inlet valve. I didn’t even know what the part was called.', name: 'Meera Joshi', role: 'Homeowner · Indore' },
  { quote: 'We ordered parts for three different jobs. The labels on the packets made it easy to hand each technician the right set.', name: 'Deepak Das', role: 'Repair Shop Owner · Kolkata' },
] : []

function ReviewCard({ review }) {
  return <figure className="flex w-[min(85vw,360px)] shrink-0 flex-col rounded-2xl border border-earth-200 bg-paper p-5 sm:p-6">
    <div aria-label="5 out of 5 stars" className="tracking-widest text-amber-500">★★★★★</div>
    <blockquote className="my-5 flex-1 text-sm leading-6 text-earth-600">“{review.quote}”</blockquote>
    <figcaption className="flex items-center gap-3 border-t border-earth-100 pt-4">
      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-olive-50 text-sm font-bold text-olive-800">
        {review.name.split(' ').map(word => word[0]).join('')}
      </span>
      <div>
        <p className="text-sm font-semibold text-earth-900">{review.name}</p>
        <p className="text-caption text-earth-500">{review.role}</p>
      </div>
    </figcaption>
  </figure>
}

function useReviewCopies(count) {
  const viewport = useRef(null)
  const [copies, setCopies] = useState(2)

  useLayoutEffect(() => {
    if (!count) return
    const frame = viewport.current
    const sequence = frame.querySelector('.review-row')
    function measure() {
      const width = sequence.getBoundingClientRect().width
      // Keep one extra complete sequence beyond the visible area for the loop.
      if (width) setCopies(Math.max(2, Math.ceil(frame.clientWidth / width) + 1))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(frame)
    observer.observe(sequence)
    return () => observer.disconnect()
  }, [count])

  return { viewport, copies }
}

export default function Testimonials({ reviews = previewReviews }) {
  const [paused, setPaused] = useState(false)
  const { viewport, copies } = useReviewCopies(reviews.length)
  return <section aria-label="Customer feedback" className="bg-paper py-12 sm:py-20">
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
      <SectionHeading eyebrow="CUSTOMER FEEDBACK" title="Trusted on the ground." />
      {reviews.length > 0 ? (
        <div className="mb-5 flex items-center justify-between gap-3 text-meta text-earth-600">
          <span>{reviews === previewReviews ? 'Preview · Sample reviews' : 'Customer reviews'}</span>
          <button className="inline-flex size-11 items-center justify-center rounded-full border border-earth-300"
            aria-label={paused ? 'Play reviews' : 'Pause reviews'} onClick={() => setPaused(!paused)}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        </div>
      ) : <Link className="font-semibold text-olive-700 underline underline-offset-4" to="/contact">Share your experience with us</Link>}
    </div>
    {reviews.length > 0 && <div ref={viewport} className="review-window" data-paused={paused}>
      <div className="review-track" style={{ '--copies': copies, '--loop-time': reviews.length * 7 + 's' }}>
        {Array.from({ length: copies }, (_, copy) => <div key={copy} aria-hidden={copy !== 0} className="review-row">
          {reviews.map(review => <ReviewCard key={review.id ?? review.name + review.quote} review={review} />)}
        </div>)}
      </div>
    </div>}
  </section>
}
