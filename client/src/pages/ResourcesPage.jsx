import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const ResourcesPage = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', name: 'All Resources', icon: '📚' },
    { id: 'immigration', name: 'Immigration & Visa', icon: '✈️' },
    { id: 'mental-health', name: 'Mental Health', icon: '🧠' },
    { id: 'family', name: 'Family Support', icon: '👨‍👩‍👧‍👦' },
    { id: 'remittance', name: 'Remittances', icon: '💸' },
    { id: 'emergency', name: 'Emergency Support', icon: '🆘' },
    { id: 'legal', name: 'Legal Help', icon: '⚖️' },
    { id: 'community', name: 'Community Organizations', icon: '🏢' }
  ];

  const resources = [
    // Immigration & Visa
    {
      category: 'immigration',
      title: 'U.S. Citizenship and Immigration Services (USCIS)',
      description: 'Official government resource for immigration information, visa applications, green card status, and citizenship processes.',
      link: 'https://www.uscis.gov',
      phone: '1-800-375-5283',
      type: 'Government Agency'
    },
    {
      category: 'immigration',
      title: 'Embassy of Nepal - Washington, D.C.',
      description: 'Consular services for Nepali citizens including passport renewal, visa services, and emergency assistance.',
      link: 'https://us.nepalembassy.gov.np',
      phone: '+1-202-667-4550',
      email: 'info@nepalembassyusa.org',
      type: 'Embassy'
    },
    {
      category: 'immigration',
      title: 'Immigration Advocates Network',
      description: 'Free and low-cost legal immigration services directory. Find immigration lawyers and accredited representatives.',
      link: 'https://www.immigrationadvocates.org',
      type: 'Legal Services'
    },
    {
      category: 'immigration',
      title: 'Visa Journey',
      description: 'Community forum and guides for immigration processes, visa applications, and real experiences from immigrants.',
      link: 'https://www.visajourney.com',
      type: 'Community Resource'
    },

    // Mental Health
    {
      category: 'mental-health',
      title: 'National Alliance on Mental Illness (NAMI)',
      description: 'Free mental health support, education, and resources. Helpline available in multiple languages.',
      link: 'https://www.nami.org',
      phone: '1-800-950-NAMI (6264)',
      type: 'Mental Health Organization',
      available: '24/7 Crisis Line'
    },
    {
      category: 'mental-health',
      title: 'Crisis Text Line',
      description: 'Free, 24/7 crisis support via text message. Text HOME to 741741 to connect with a crisis counselor.',
      link: 'https://www.crisistextline.org',
      phone: 'Text: 741741',
      type: 'Crisis Support',
      available: '24/7'
    },
    {
      category: 'mental-health',
      title: 'BetterHelp - Online Therapy',
      description: 'Professional online counseling. Many therapists have experience with immigrant and diaspora communities.',
      link: 'https://www.betterhelp.com',
      type: 'Therapy Service'
    },
    {
      category: 'mental-health',
      title: 'Immigrant & Refugee Mental Health',
      description: 'Specialized mental health resources for immigrants dealing with cultural adjustment, homesickness, and identity issues.',
      link: 'https://www.samhsa.gov',
      phone: '1-800-662-4357',
      type: 'Government Resource'
    },
    {
      category: 'mental-health',
      title: 'Asian Mental Health Collective',
      description: 'Directory of South Asian and Asian therapists. Culturally-sensitive mental health support.',
      link: 'https://www.asianmhc.org',
      type: 'Therapy Directory'
    },

    // Family Support
    {
      category: 'family',
      title: 'International Social Service (ISS)',
      description: 'Helps families separated by borders, including child welfare issues, family reunification, and cross-border family matters.',
      link: 'https://www.iss-usa.org',
      phone: '+1-443-451-1200',
      type: 'Family Services'
    },
    {
      category: 'family',
      title: 'National Domestic Violence Hotline',
      description: 'Confidential support for domestic violence victims. Available 24/7 in multiple languages.',
      link: 'https://www.thehotline.org',
      phone: '1-800-799-7233',
      type: 'Crisis Support',
      available: '24/7'
    },
    {
      category: 'family',
      title: 'Childcare Finder',
      description: 'Locate childcare services, preschools, and after-school programs in your area.',
      link: 'https://www.childcare.gov',
      type: 'Childcare Resource'
    },
    {
      category: 'family',
      title: 'Family Reunification Services',
      description: 'Assistance with family visa applications, sponsorships, and bringing family members to your country.',
      type: 'Immigration Service'
    },

    // Remittances
    {
      category: 'remittance',
      title: 'Wise (formerly TransferWise)',
      description: 'Low-cost international money transfers to Nepal. Transparent fees and competitive exchange rates.',
      link: 'https://wise.com',
      type: 'Money Transfer',
      fees: 'Low fees, ~1-2%'
    },
    {
      category: 'remittance',
      title: 'Western Union',
      description: 'Established money transfer service with extensive Nepal pickup locations. Send money online or in-person.',
      link: 'https://www.westernunion.com',
      phone: '1-800-325-6000',
      type: 'Money Transfer',
      fees: 'Varies by amount'
    },
    {
      category: 'remittance',
      title: 'MoneyGram',
      description: 'Fast international money transfers to Nepal. Available at many retail locations worldwide.',
      link: 'https://www.moneygram.com',
      phone: '1-800-926-9400',
      type: 'Money Transfer'
    },
    {
      category: 'remittance',
      title: 'Remitly',
      description: 'Mobile-first remittance service with competitive rates for Nepal transfers. Fast delivery options.',
      link: 'https://www.remitly.com',
      type: 'Money Transfer',
      fees: 'Low fees for Nepal'
    },
    {
      category: 'remittance',
      title: 'IME London',
      description: 'Nepali remittance company with favorable rates for Nepal transfers. Popular in UK and Australia.',
      link: 'https://www.imelondon.com',
      type: 'Money Transfer'
    },
    {
      category: 'remittance',
      title: 'Comparison: Remittance to Nepal',
      description: 'Compare fees and exchange rates across different services before sending money to Nepal.',
      link: 'https://www.monito.com/en/compare/nepal',
      type: 'Comparison Tool'
    },

    // Emergency Support
    {
      category: 'emergency',
      title: 'Nepal Earthquake Relief Fund',
      description: 'Emergency fund for earthquake and natural disaster relief in Nepal. Coordinated by Non-Resident Nepali Association.',
      type: 'Emergency Fund'
    },
    {
      category: 'emergency',
      title: 'Embassy Emergency Services',
      description: 'Contact your nearest Nepali embassy or consulate for emergency assistance including lost passports, legal trouble, or family emergencies.',
      phone: 'US: +1-202-667-4550',
      type: 'Embassy Services',
      available: '24/7 Emergency Line'
    },
    {
      category: 'emergency',
      title: 'Red Cross Nepal',
      description: 'Disaster relief and emergency assistance in Nepal. International tracing service for family members.',
      link: 'https://www.nrcs.org',
      type: 'Humanitarian Organization'
    },
    {
      category: 'emergency',
      title: 'Nepal Police Hotline',
      description: 'Emergency police services in Nepal for family emergencies back home.',
      phone: 'Nepal: 100 or +977-1-4411210',
      type: 'Emergency Services'
    },
    {
      category: 'emergency',
      title: 'Medical Emergency in Nepal',
      description: 'Emergency medical services and ambulance in Nepal.',
      phone: 'Nepal Ambulance: 102',
      type: 'Medical Emergency'
    },
    {
      category: 'emergency',
      title: 'Nepal Disaster Relief Hub',
      description: 'Real-time information and coordination during natural disasters and emergencies in Nepal.',
      type: 'Emergency Information'
    },

    // Legal Help
    {
      category: 'legal',
      title: 'Legal Services Corporation',
      description: 'Free legal aid for low-income individuals. Help with housing, family law, immigration, and more.',
      link: 'https://www.lsc.gov',
      type: 'Legal Aid'
    },
    {
      category: 'legal',
      title: 'American Immigration Lawyers Association',
      description: 'Find qualified immigration attorneys. Referral service for immigration legal help.',
      link: 'https://www.aila.org',
      type: 'Legal Referral'
    },
    {
      category: 'legal',
      title: 'Pro Bono Immigration Legal Services',
      description: 'Free or low-cost immigration legal services for those who cannot afford an attorney.',
      link: 'https://www.immigrationadvocates.org/nonprofit/legaldirectory',
      type: 'Legal Services'
    },
    {
      category: 'legal',
      title: 'Worker Rights Information',
      description: 'Know your rights as a worker, including minimum wage, overtime, and workplace safety.',
      link: 'https://www.dol.gov/general/topic/workers-rights',
      type: 'Worker Rights'
    },

    // Community Organizations
    {
      category: 'community',
      title: 'Non-Resident Nepali Association (NRNA)',
      description: 'Global organization connecting Nepali diaspora. Regional chapters worldwide offering community support.',
      link: 'https://www.nrna.org',
      type: 'Community Organization'
    },
    {
      category: 'community',
      title: 'Nepali Cultural Centers',
      description: 'Find Nepali cultural centers, temples, and community halls in your area for cultural events and support.',
      type: 'Cultural Centers'
    },
    {
      category: 'community',
      title: 'Nepal Youth Foundation',
      description: 'Supporting Nepali children and communities through education and healthcare programs.',
      link: 'https://www.nepalyouthfoundation.org',
      type: 'Nonprofit Organization'
    },
    {
      category: 'community',
      title: 'Local Nepali Associations',
      description: 'Connect with Nepali community associations in major cities: NYC, SF, LA, Chicago, London, Sydney, etc.',
      type: 'Community Groups'
    }
  ];

  const filteredResources = resources.filter(resource => {
    const matchesCategory = activeCategory === 'all' || resource.category === activeCategory;
    const matchesSearch = searchQuery === '' || 
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="container" style={{ marginTop: '3rem', marginBottom: '4rem' }}>
      <div className="mb-3">
        <h1>Advice & Support Resources</h1>
        <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem', fontSize: '1.125rem' }}>
          Essential resources for the Nepali diaspora community
        </p>
      </div>

      {/* Emergency Banner */}
      <div 
        className="card mb-3"
        style={{ 
          background: 'linear-gradient(135deg, var(--crimson) 0%, #d32f2f 100%)',
          color: 'white'
        }}
      >
        <h2 style={{ color: 'white', marginBottom: '1rem' }}>🆘 Emergency Contacts</h2>
        <div className="grid grid-3" style={{ gap: '1.5rem' }}>
          <div>
            <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Nepal Emergency</p>
            <p style={{ margin: 0 }}>Police: 100</p>
            <p style={{ margin: 0 }}>Ambulance: 102</p>
            <p style={{ margin: 0 }}>Fire: 101</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Embassy (USA)</p>
            <p style={{ margin: 0 }}>+1-202-667-4550</p>
            <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>24/7 Emergency Line</p>
          </div>
          <div>
            <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Crisis Support</p>
            <p style={{ margin: 0 }}>Crisis Text: 741741</p>
            <p style={{ margin: 0 }}>NAMI: 1-800-950-6264</p>
            <p style={{ margin: 0 }}>National DV: 1-800-799-7233</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="card mb-2">
        <input
          type="text"
          className="form-input"
          placeholder="🔍 Search resources..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ fontSize: '1.125rem' }}
        />
      </div>

      {/* Category Filters */}
      <div className="card mb-3">
        <div style={{ 
          display: 'flex', 
          gap: '0.75rem', 
          flexWrap: 'wrap'
        }}>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              style={{
                padding: '0.75rem 1.5rem',
                background: activeCategory === cat.id ? 'var(--crimson)' : 'var(--off-white)',
                color: activeCategory === cat.id ? 'white' : 'var(--charcoal)',
                border: 'none',
                borderRadius: 'var(--radius-xl)',
                cursor: 'pointer',
                fontWeight: activeCategory === cat.id ? 600 : 400,
                fontSize: '1rem',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Resources Grid */}
      {filteredResources.length === 0 ? (
        <div className="card text-center">
          <p style={{ color: 'var(--warm-gray)' }}>
            No resources found matching your search.
          </p>
        </div>
      ) : (
        <div className="grid grid-2" style={{ gap: '1.5rem' }}>
          {filteredResources.map((resource, index) => (
            <ResourceCard key={index} resource={resource} />
          ))}
        </div>
      )}

      {/* Community Support Section */}
      <div className="card mt-3" style={{ background: 'var(--off-white)' }}>
        <h2 className="mb-2">💬 Need More Help?</h2>
        <p style={{ marginBottom: '1rem' }}>
          Connect with the community for advice and support:
        </p>
        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
          <Link to="/forum" className="btn btn-primary">
            🗣️ Ask in Forum
          </Link>
          <Link to="/messages" className="btn btn-secondary">
            💬 Message Community Members
          </Link>
          <button 
            className="btn btn-outline"
            onClick={() => window.location.href = 'mailto:support@nepalidiaspora.com'}
          >
            📧 Email Support Team
          </button>
        </div>
      </div>
    </div>
  );
};

// Resource Card Component
const ResourceCard = ({ resource }) => {
  return (
    <div className="card" style={{ height: '100%' }}>
      <div className="flex items-start justify-between mb-2">
        <h3 style={{ margin: 0, flex: 1 }}>{resource.title}</h3>
        <span
          style={{
            padding: '0.25rem 0.75rem',
            background: 'rgba(220, 20, 60, 0.1)',
            color: 'var(--crimson)',
            borderRadius: 'var(--radius-xl)',
            fontSize: '0.75rem',
            fontWeight: 600,
            whiteSpace: 'nowrap'
          }}
        >
          {resource.type}
        </span>
      </div>

      <p style={{ color: 'var(--warm-gray)', marginBottom: '1rem', fontSize: '0.9375rem' }}>
        {resource.description}
      </p>

      <div style={{ marginTop: 'auto' }}>
        {resource.link && (
          <div style={{ marginBottom: '0.5rem' }}>
            <a
              href={resource.link}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: 'var(--crimson)',
                textDecoration: 'none',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              🔗 Visit Website
            </a>
          </div>
        )}

        {resource.phone && (
          <div style={{ marginBottom: '0.5rem' }}>
            <a
              href={`tel:${resource.phone.replace(/[^0-9+]/g, '')}`}
              style={{
                color: 'var(--nepal-blue)',
                textDecoration: 'none',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              📞 {resource.phone}
            </a>
          </div>
        )}

        {resource.email && (
          <div style={{ marginBottom: '0.5rem' }}>
            <a
              href={`mailto:${resource.email}`}
              style={{
                color: 'var(--nepal-blue)',
                textDecoration: 'none',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              📧 {resource.email}
            </a>
          </div>
        )}

        {resource.available && (
          <div style={{ 
            marginTop: '0.75rem',
            padding: '0.5rem',
            background: 'rgba(76, 175, 80, 0.1)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.875rem',
            color: 'var(--emerald)',
            fontWeight: 600
          }}>
            ⏰ {resource.available}
          </div>
        )}

        {resource.fees && (
          <div style={{ 
            marginTop: '0.5rem',
            fontSize: '0.875rem',
            color: 'var(--warm-gray)'
          }}>
            💵 {resource.fees}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResourcesPage;
