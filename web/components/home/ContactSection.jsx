
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
} from "lucide-react";

const ContactSection = () => {
  return (
    <section
      id="contact-us"
      className="bg-surface px-5 py-20 md:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="mb-3 inline-block rounded-full bg-danger-faint px-4 py-2 text-sm font-semibold text-brand">
            Get In Touch
          </span>

          <h2 className="text-3xl font-bold text-ink md:text-4xl">
            Contact <span className="text-brand">Us</span>
          </h2>

          <p className="mt-4 leading-7 text-ink-muted-strong">
            Have questions or need assistance? We are here to help.
            Feel free to get in touch with our team.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Contact Information */}
          <div className="rounded-2xl bg-brand-fill p-8 text-white md:p-10">
            <h3 className="mb-3 text-2xl font-bold">
              Let&apos;s Talk
            </h3>

            <p className="mb-10 leading-7 text-white/75">
              Whether you want to donate blood or need help finding
              a donor, our team is ready to support you.
            </p>

            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-white/10 p-3">
                  <Phone size={22} />
                </div>
                <div>
                  <h4 className="font-semibold">Phone Number</h4>
                  <p className="mt-1 text-sm text-white/75">
                    +880 1798-546751
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-white/10 p-3">
                  <Mail size={22} />
                </div>
                <div>
                  <h4 className="font-semibold">Email Address</h4>
                  <p className="mt-1 text-sm text-white/75">
                    raihankabir1952@gmail.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-white/10 p-3">
                  <MapPin size={22} />
                </div>
                <div>
                  <h4 className="font-semibold">Location</h4>
                  <p className="mt-1 text-sm text-white/75">
                    Bangladesh
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-white/10 p-3">
                  <Clock size={22} />
                </div>
                <div>
                  <h4 className="font-semibold">Availability</h4>
                  <p className="mt-1 text-sm text-white/75">
                    Always here to help
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="rounded-2xl border border-line-soft bg-soft/40 p-8 md:p-10">
            <h3 className="mb-2 text-2xl font-bold text-ink">
              Send Us a Message
            </h3>

            <p className="mb-8 text-sm text-ink-muted-strong">
              Fill out the form below and let us know how we can help.
            </p>

            <form className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-ink"
                >
                  Your Name
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Enter your name"
                  required
                  className="w-full rounded-lg border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-subtle outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-ink"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  required
                  className="w-full rounded-lg border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-subtle outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
                />
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold text-ink"
                >
                  Subject
                </label>
                <input
                  id="subject"
                  type="text"
                  placeholder="Enter subject"
                  required
                  className="w-full rounded-lg border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-subtle outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-ink"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  rows={5}
                  placeholder="Write your message..."
                  required
                  className="w-full resize-none rounded-lg border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-subtle outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-fill px-6 py-3.5 font-semibold text-white transition hover:bg-brand-accent-fill"
              >
                Send Message
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
