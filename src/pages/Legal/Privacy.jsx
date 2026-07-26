import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import TocSidebar from '@/components/common/TocSidebar';

const SECTIONS = [
  { id: 'what-we-collect', label: '1. Information We Collect' },
  { id: 'how-we-use', label: '2. How We Use It' },
  { id: 'data-table', label: '3. Data Processing Table' },
  { id: 'sharing', label: '4. Information Sharing' },
  { id: 'cookies', label: '5. Cookies' },
  { id: 'retention', label: '6. Data Retention' },
  { id: 'your-rights', label: '7. Your Rights (GDPR)' },
  { id: 'security', label: '8. Security' },
  { id: 'contact', label: '9. Contact' },
];

const DATA_TABLE = [
  { type: 'Name & email', purpose: 'Account creation, login, notifications', basis: 'Contract', retention: 'Until account deleted' },
  { type: 'Phone number', purpose: 'Agent/owner contact', basis: 'Consent', retention: 'Until account deleted' },
  { type: 'Property listings', purpose: 'Platform functionality', basis: 'Contract', retention: 'Until listing removed' },
  { type: 'IP address & browser', purpose: 'Security, fraud prevention', basis: 'Legitimate interest', retention: '12 months' },
  { type: 'Usage analytics', purpose: 'Service improvement', basis: 'Consent', retention: '26 months' },
  { type: 'Payment details', purpose: 'Subscription & boost payments', basis: 'Contract', retention: '7 years (tax law)' },
  { type: 'Saved searches', purpose: 'Alerts & personalization', basis: 'Consent', retention: 'Until deleted by user' },
];

export default function Privacy() {
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-8">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <span className="text-gray-900 dark:text-white">Privacy Policy</span>
        </nav>

        <div className="flex gap-12">
          <TocSidebar sections={SECTIONS} />

          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Privacy Policy</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-10">Last updated: January 2025</p>

            <div className="space-y-10 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              <section id="what-we-collect">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">1. Information We Collect</h2>
                <p className="mb-3">We collect information you provide directly and information collected automatically as you use the Platform:</p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong className="text-gray-900 dark:text-white">Account data:</strong> Name, email address, phone number, account type.</li>
                  <li><strong className="text-gray-900 dark:text-white">Listing data:</strong> Property details, photos, videos, floor plans, pricing.</li>
                  <li><strong className="text-gray-900 dark:text-white">Payment data:</strong> Billing information processed securely via our payment provider.</li>
                  <li><strong className="text-gray-900 dark:text-white">Usage data:</strong> Pages visited, searches performed, properties saved, time on Platform.</li>
                  <li><strong className="text-gray-900 dark:text-white">Device data:</strong> IP address, browser type, operating system, referring URL.</li>
                </ul>
              </section>

              <section id="how-we-use">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">2. How We Use Information</h2>
                <p>We use collected information to:</p>
                <ul className="list-disc pl-5 mt-3 space-y-1.5">
                  <li>Provide, operate, and improve the Platform.</li>
                  <li>Send notifications you have requested (price alerts, saved search matches).</li>
                  <li>Personalize your experience based on your preferences and activity.</li>
                  <li>Process payments and manage subscriptions.</li>
                  <li>Detect and prevent fraud and abuse.</li>
                  <li>Comply with legal obligations under Romanian and EU law.</li>
                </ul>
              </section>

              <section id="data-table">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">3. Data Processing Table</h2>
                <p className="mb-4">Detailed breakdown of data we process, why, the legal basis, and how long we keep it:</p>
                <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-[#222]">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-[#111] border-b border-gray-200 dark:border-[#222]">
                        {['Data type', 'Purpose', 'Legal basis', 'Retention'].map(h => (
                          <th key={h} className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {DATA_TABLE.map((row, i) => (
                        <tr key={i} className="border-b border-gray-100 dark:border-[#1a1a1a] last:border-0">
                          <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{row.type}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.purpose}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.basis}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.retention}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section id="sharing">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">4. Information Sharing</h2>
                <p>We do not sell your personal data. We may share data in the following limited circumstances:</p>
                <ul className="list-disc pl-5 mt-3 space-y-1.5">
                  <li><strong className="text-gray-900 dark:text-white">Service providers:</strong> Hosting, payment processing, email delivery, analytics — under strict data processing agreements.</li>
                  <li><strong className="text-gray-900 dark:text-white">Law enforcement:</strong> When required by Romanian or EU law, court order, or to protect our rights.</li>
                  <li><strong className="text-gray-900 dark:text-white">Business transfers:</strong> In the event of a merger or acquisition, your data may be transferred as a business asset.</li>
                </ul>
              </section>

              <section id="cookies">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">5. Cookies</h2>
                <p>We use cookies to remember your preferences, maintain your session, and analyze usage patterns. Cookie types:</p>
                <ul className="list-disc pl-5 mt-3 space-y-1.5">
                  <li><strong className="text-gray-900 dark:text-white">Strictly necessary:</strong> Required for the Platform to function. Cannot be disabled.</li>
                  <li><strong className="text-gray-900 dark:text-white">Preference:</strong> Remember your language, currency, and dark mode settings.</li>
                  <li><strong className="text-gray-900 dark:text-white">Analytics:</strong> Aggregate usage statistics (opt-in via cookie banner).</li>
                  <li><strong className="text-gray-900 dark:text-white">Marketing:</strong> Retargeting ads (opt-in only).</li>
                </ul>
                <p className="mt-3">You can manage cookie preferences via our cookie consent banner or your browser settings.</p>
              </section>

              <section id="retention">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">6. Data Retention</h2>
                <p>We retain personal data as long as your account is active or as needed to provide services. Specific retention periods are listed in the data processing table above. You may request deletion by contacting us; some data may be retained for legal compliance after account deletion.</p>
              </section>

              <section id="your-rights">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">7. Your Rights (GDPR)</h2>
                <p>Under GDPR (EU 2016/679) you have the following rights regarding your personal data:</p>
                <ul className="list-disc pl-5 mt-3 space-y-1.5">
                  <li><strong className="text-gray-900 dark:text-white">Access:</strong> Request a copy of your personal data (Art. 15).</li>
                  <li><strong className="text-gray-900 dark:text-white">Rectification:</strong> Correct inaccurate data (Art. 16).</li>
                  <li><strong className="text-gray-900 dark:text-white">Erasure:</strong> Request deletion ("right to be forgotten") (Art. 17).</li>
                  <li><strong className="text-gray-900 dark:text-white">Restriction:</strong> Restrict processing in certain circumstances (Art. 18).</li>
                  <li><strong className="text-gray-900 dark:text-white">Portability:</strong> Receive your data in a structured format (Art. 20).</li>
                  <li><strong className="text-gray-900 dark:text-white">Object:</strong> Object to processing for direct marketing (Art. 21).</li>
                </ul>
                <p className="mt-3">To exercise any right, visit our <Link to="/gdpr" className="text-primary hover:underline">GDPR Rights page</Link> or email <a href="mailto:privacy@luoro.ro" className="text-primary hover:underline">privacy@luoro.ro</a>. We will respond within 30 days.</p>
              </section>

              <section id="security">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">8. Security</h2>
                <p>We use industry-standard encryption (TLS in transit, AES-256 at rest) and security measures to protect your data. Access to personal data is restricted to authorized personnel only. However, no method of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.</p>
              </section>

              <section id="contact">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">9. Contact</h2>
                <p>For privacy questions or to exercise your GDPR rights, contact our Data Protection Officer:</p>
                <ul className="mt-3 space-y-1">
                  <li>Email: <a href="mailto:privacy@luoro.ro" className="text-primary hover:underline">privacy@luoro.ro</a></li>
                  <li>Address: Str. Exemple 1, Sector 1, București, România</li>
                </ul>
                <p className="mt-3">You also have the right to lodge a complaint with the Romanian Data Protection Authority (ANSPDCP) at <a href="https://www.dataprotection.ro" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">dataprotection.ro</a>.</p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
