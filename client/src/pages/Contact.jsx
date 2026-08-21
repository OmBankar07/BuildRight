import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { MapPin, Phone, Mail, Clock, Send, ShieldCheck, Truck, Headphones, Award, Building2 } from 'lucide-react';
import PageHero from '../components/common/PageHero';
import api from '../services/api';

const features = [
  { icon: ShieldCheck, label: "We're Here to Help" },
  { icon: Mail, label: "Let's Build Together" },
];

export default function Contact() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      await api.post('/contact', data);
      toast.success("Message sent! We'll get back to you shortly.");
      reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send your message — please try again.');
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="Contact Us"
        titleLine1="WE'RE HERE TO HELP."
        titleLine2="LET'S BUILD TOGETHER."
        description="Have a question, need a quote, or want to partner with us? Get in touch with our team – we'd love to hear from you!"
        bgImage="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1600&auto=format&fit=crop"
        features={features}
      />

      <section className="container-app -mt-16 relative z-20 pb-20">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Office info */}
          <div className="bg-white rounded-xl2 shadow-card-hover p-6 space-y-6">
            <div>
              <p className="text-xs font-bold text-navy-400 tracking-widest mb-2">OUR OFFICE</p>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-accent-500 shrink-0 mt-0.5" />
                <p className="text-sm text-navy-700 leading-relaxed">
                  BuildRight Building Materials Pvt. Ltd.<br />23, Construction Hub, Industrial Area,<br />Pune – 411026, Maharashtra, India
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-navy-400 tracking-widest mb-2">PHONE</p>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-accent-500 shrink-0" />
                <p className="text-sm text-navy-700">+91 98765 43210<br />+91 87654 32109</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-navy-400 tracking-widest mb-2">EMAIL</p>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-accent-500 shrink-0" />
                <p className="text-sm text-navy-700">info@buildright.com<br />support@buildright.com</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-navy-400 tracking-widest mb-2">WORKING HOURS</p>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-accent-500 shrink-0" />
                <p className="text-sm text-navy-700">Mon – Sat: 9:00 AM – 6:00 PM<br />Sunday: Closed</p>
              </div>
            </div>
          </div>

          {/* Interactive map — Google's plain embed endpoint needs no API key */}
          <div className="bg-navy-50 rounded-xl2 shadow-card overflow-hidden flex flex-col">
            <iframe
              title="BuildRight office location"
              className="flex-1 w-full min-h-[260px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${encodeURIComponent(
                'BuildRight Building Materials, 23 Construction Hub, Industrial Area, Pune, Maharashtra 411026'
              )}&output=embed`}
            />
            <div className="p-5 flex items-start gap-3 bg-white">
              <Building2 className="w-5 h-5 text-accent-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-navy-900">Easy to reach!</p>
                <p className="text-xs text-navy-500 mt-1">We are located in the heart of the industrial area with easy access and parking space available.</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-xl2 shadow-card-hover p-6">
            <h3 className="font-display font-bold text-navy-900 mb-5">Send Us a Message</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <input
                    {...register('name', { required: true })}
                    placeholder="Your Name"
                    className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                  />
                  {errors.name && <p className="text-xs text-red-500 mt-1">Name is required</p>}
                </div>
                <div>
                  <input
                    {...register('email', { required: true, pattern: /^\S+@\S+$/i })}
                    placeholder="Your Email"
                    className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                  />
                  {errors.email && <p className="text-xs text-red-500 mt-1">Valid email required</p>}
                </div>
              </div>
              <input
                {...register('phone', { required: true })}
                placeholder="Phone Number"
                className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
              <input
                {...register('subject', { required: true })}
                placeholder="Subject"
                className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
              <textarea
                {...register('message', { required: true })}
                placeholder="Your Message"
                rows={4}
                className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
              />
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center !shadow-none disabled:opacity-60">
                {isSubmitting ? 'Sending...' : 'SEND MESSAGE'} <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="cta-strip">
        <div className="container-app py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: ShieldCheck, title: '100% Trusted', desc: 'Reliable & Verified Suppliers' },
            { icon: Truck, title: 'Fast Delivery', desc: 'On-Time, Every Time' },
            { icon: Headphones, title: 'Expert Support', desc: 'We are here to help' },
            { icon: Award, title: 'Best Quality', desc: 'Premium Materials Guaranteed' },
          ].map((f) => (
            <div key={f.title} className="flex items-center gap-3">
              <f.icon className="w-6 h-6 text-accent-500 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-white">{f.title}</p>
                <p className="text-xs text-navy-400">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
