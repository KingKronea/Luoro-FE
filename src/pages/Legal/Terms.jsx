import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import TocSidebar from '@/components/common/TocSidebar';

const SECTIONS = [
  { id: 'acceptance', label: '1. Acceptance of Terms' },
  { id: 'use-of-service', label: '2. Use of Service' },
  { id: 'user-accounts', label: '3. User Accounts' },
  { id: 'listing-content', label: '4. Listing Content' },
  { id: 'privacy', label: '5. Privacy' },
  { id: 'intellectual-property', label: '6. Intellectual Property' },
  { id: 'limitation', label: '7. Limitation of Liability' },
  { id: 'disclaimer', label: '8. Disclaimer of Warranties' },
  { id: 'termination', label: '9. Termination' },
  { id: 'changes', label: '10. Changes to Terms' },
  { id: 'contact', label: '11. Contact' },
];

export default function Terms() {
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-8">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <span className="text-gray-900 dark:text-white">Terms of Service</span>
        </nav>

        <div className="flex gap-12">
          <TocSidebar sections={SECTIONS} />

          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Terms of Service</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-10">Last updated: January 2025</p>

            <div className="space-y-10 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              <section id="acceptance">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">1. Acceptance of Terms</h2>
                <p>By accessing and using Luoro.ro ("Platform") you accept and agree to be bound by these Terms of Service and our <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>. If you do not agree with any part of these terms, you may not access or use the Platform.</p>
                <p className="mt-3">These terms apply to all visitors, users, and others who access or use the Platform, whether as a property seeker, owner, agent, or agency.</p>
              </section>

              <section id="use-of-service">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">2. Use of Service</h2>
                <p>Luoro.ro provides an online marketplace platform for real estate listings in Romania. Users may browse, search, and list residential and commercial properties.</p>
                <ul className="list-disc pl-5 mt-3 space-y-1.5">
                  <li>You must be at least 18 years old to create an account.</li>
                  <li>All listings must be accurate, current, and comply with Romanian law.</li>
                  <li>Duplicate, spam, or fraudulent listings are prohibited and will be removed.</li>
                  <li>You may not use the Platform to engage in any illegal or unauthorized purpose.</li>
                  <li>You may not attempt to interfere with the security or proper operation of the Platform.</li>
                </ul>
              </section>

              <section id="user-accounts">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">3. User Accounts</h2>
                <p>You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.</p>
                <p className="mt-3">Luoro.ro reserves the right to suspend or terminate accounts that violate these terms, engage in fraudulent activity, or harm other users.</p>
              </section>

              <section id="listing-content">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">4. Listing Content</h2>
                <p>Users are solely responsible for the accuracy, legality, and completeness of their property listings. By posting a listing you represent and warrant that:</p>
                <ul className="list-disc pl-5 mt-3 space-y-1.5">
                  <li>You have the legal right to list or advertise the property.</li>
                  <li>All information provided is accurate and not misleading.</li>
                  <li>Photos and media are owned by you or used with permission.</li>
                  <li>The listing complies with all applicable Romanian and EU laws.</li>
                </ul>
                <p className="mt-3">Luoro.ro reserves the right to remove any listing at its sole discretion, without notice, for any violation of these terms.</p>
              </section>

              <section id="privacy">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">5. Privacy</h2>
                <p>Your use of Luoro.ro is governed by our <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link> and <Link to="/gdpr" className="text-primary hover:underline">GDPR Rights page</Link>. Please review these documents to understand how we collect, use, and protect your personal information.</p>
              </section>

              <section id="intellectual-property">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">6. Intellectual Property</h2>
                <p>The Platform, including its design, text, graphics, logos, and software, is the property of Luoro.ro and is protected by Romanian and international copyright and intellectual property laws.</p>
                <p className="mt-3">You retain ownership of the content you post (photos, descriptions), but grant Luoro.ro a non-exclusive, royalty-free license to use, display, and distribute that content in connection with operating the Platform.</p>
                <p className="mt-3">You may not copy, reproduce, or redistribute Platform content without prior written permission.</p>
              </section>

              <section id="limitation">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">7. Limitation of Liability</h2>
                <p>Luoro.ro is a marketplace platform and is not a party to any real estate transaction. We do not verify the accuracy of listings and are not responsible for any agreement, transaction, or dispute between users.</p>
                <p className="mt-3">To the maximum extent permitted by law, Luoro.ro shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Platform.</p>
              </section>

              <section id="disclaimer">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">8. Disclaimer of Warranties</h2>
                <p>The Platform is provided "as is" and "as available" without warranties of any kind, express or implied. Luoro.ro does not warrant that the Platform will be uninterrupted, error-free, or free of viruses or other harmful components.</p>
                <p className="mt-3">We make no representations about the accuracy, reliability, or completeness of any listing or content posted by users.</p>
              </section>

              <section id="termination">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">9. Termination</h2>
                <p>You may delete your account at any time from your account settings. We may terminate or suspend your access immediately, without prior notice, for conduct that we determine violates these Terms or is harmful to other users, the Platform, or third parties.</p>
                <p className="mt-3">Upon termination, your right to use the Platform will immediately cease. Provisions that by their nature should survive termination (including ownership provisions, warranty disclaimers, and limitations of liability) shall survive.</p>
              </section>

              <section id="changes">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">10. Changes to Terms</h2>
                <p>We reserve the right to modify these Terms at any time. Changes will be posted on this page with an updated date. Your continued use of the Platform after changes are posted constitutes your acceptance of the revised Terms.</p>
                <p className="mt-3">For material changes, we will provide reasonable notice via email or a prominent notice on the Platform.</p>
              </section>

              <section id="contact">
                <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">11. Contact</h2>
                <p>For questions about these Terms of Service, contact our legal team:</p>
                <ul className="mt-3 space-y-1">
                  <li>Email: <a href="mailto:legal@luoro.ro" className="text-primary hover:underline">legal@luoro.ro</a></li>
                  <li>Address: Str. Exemple 1, Sector 1, București, România</li>
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
