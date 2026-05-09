// Lawyers
export const lawyers = [
  { id: 1, name: 'Sarah Mitchell', email: 'sarah.mitchell@email.com', specialization: 'Corporate Law', experience: '8 years', status: 'pending', appliedAt: '2024-03-10', documents: ['bar_certificate.pdf', 'id_proof.pdf', 'degree.pdf'], avatar: null },
  { id: 2, name: 'James Thornton', email: 'james.thornton@email.com', specialization: 'Criminal Defense', experience: '12 years', status: 'approved', appliedAt: '2024-03-08', documents: ['bar_certificate.pdf', 'id_proof.pdf'], avatar: null },
  { id: 3, name: 'Priya Sharma', email: 'priya.sharma@email.com', specialization: 'Family Law', experience: '5 years', status: 'rejected', appliedAt: '2024-03-07', documents: ['bar_certificate.pdf'], avatar: null },
  { id: 4, name: 'Marcus Williams', email: 'marcus.w@email.com', specialization: 'Immigration Law', experience: '9 years', status: 'pending', appliedAt: '2024-03-09', documents: ['bar_certificate.pdf', 'id_proof.pdf', 'degree.pdf', 'experience.pdf'], avatar: null },
  { id: 5, name: 'Emily Chen', email: 'emily.chen@email.com', specialization: 'Intellectual Property', experience: '6 years', status: 'approved', appliedAt: '2024-03-06', documents: ['bar_certificate.pdf', 'id_proof.pdf'], avatar: null },
  { id: 6, name: 'Robert Keller', email: 'r.keller@email.com', specialization: 'Tax Law', experience: '15 years', status: 'approved', appliedAt: '2024-03-05', documents: ['bar_certificate.pdf', 'id_proof.pdf', 'degree.pdf'], avatar: null },
  { id: 7, name: 'Fatima Al-Hassan', email: 'fatima.h@email.com', specialization: 'Contract Law', experience: '7 years', status: 'pending', appliedAt: '2024-03-11', documents: ['bar_certificate.pdf', 'id_proof.pdf'], avatar: null },
  { id: 8, name: 'David Okafor', email: 'd.okafor@email.com', specialization: 'Civil Litigation', experience: '10 years', status: 'approved', appliedAt: '2024-03-04', documents: ['bar_certificate.pdf', 'id_proof.pdf', 'degree.pdf'], avatar: null },
]

// Public Services
export const services = [
  { id: 1, title: 'Contract Drafting & Review', lawyer: 'James Thornton', category: 'Corporate', price: 299, status: 'active', rating: 4.8, reviews: 124, createdAt: '2024-02-15', flagged: false },
  { id: 2, title: 'Criminal Defense Consultation', lawyer: 'James Thornton', category: 'Criminal', price: 150, status: 'active', rating: 4.9, reviews: 89, createdAt: '2024-02-20', flagged: false },
  { id: 3, title: 'Divorce & Separation Guidance', lawyer: 'Emily Chen', category: 'Family', price: 200, status: 'flagged', rating: 3.2, reviews: 12, createdAt: '2024-03-01', flagged: true },
  { id: 4, title: 'Immigration Visa Assistance', lawyer: 'David Okafor', category: 'Immigration', price: 450, status: 'active', rating: 4.7, reviews: 56, createdAt: '2024-02-28', flagged: false },
  { id: 5, title: 'Patent Filing Support', lawyer: 'Emily Chen', category: 'IP', price: 800, status: 'active', rating: 4.6, reviews: 33, createdAt: '2024-03-02', flagged: false },
  { id: 6, title: 'Tax Planning Advisory', lawyer: 'Robert Keller', category: 'Tax', price: 350, status: 'removed', rating: 2.1, reviews: 8, createdAt: '2024-03-05', flagged: true },
  { id: 7, title: 'Employment Contract Review', lawyer: 'Robert Keller', category: 'Corporate', price: 199, status: 'active', rating: 4.5, reviews: 77, createdAt: '2024-02-10', flagged: false },
  { id: 8, title: 'Real Estate Due Diligence', lawyer: 'David Okafor', category: 'Civil', price: 600, status: 'active', rating: 4.8, reviews: 41, createdAt: '2024-03-08', flagged: false },
]

// Contracts
export const contracts = [
  { id: 'CTR-001', client: 'Alex Johnson', lawyer: 'James Thornton', service: 'Contract Drafting & Review', amount: 299, status: 'completed', startDate: '2024-02-01', endDate: '2024-02-15', dispute: false, notes: '' },
  { id: 'CTR-002', client: 'Maria Garcia', lawyer: 'Emily Chen', service: 'Divorce & Separation Guidance', amount: 200, status: 'disputed', startDate: '2024-02-20', endDate: null, dispute: true, notes: 'Client claims work was incomplete' },
  { id: 'CTR-003', client: 'Tom Bradley', lawyer: 'David Okafor', service: 'Immigration Visa Assistance', amount: 450, status: 'active', startDate: '2024-03-01', endDate: null, dispute: false, notes: '' },
  { id: 'CTR-004', client: 'Sophie Turner', lawyer: 'Robert Keller', service: 'Tax Planning Advisory', amount: 350, status: 'pending', startDate: '2024-03-10', endDate: null, dispute: false, notes: '' },
  { id: 'CTR-005', client: 'Lucas Brown', lawyer: 'James Thornton', service: 'Employment Contract Review', amount: 199, status: 'delivered', startDate: '2024-03-05', endDate: '2024-03-09', dispute: false, notes: '' },
  { id: 'CTR-006', client: 'Nina Patel', lawyer: 'Emily Chen', service: 'Patent Filing Support', amount: 800, status: 'revision_requested', startDate: '2024-03-02', endDate: null, dispute: false, notes: 'Client requested revisions on filing' },
  { id: 'CTR-007', client: 'Jason Kim', lawyer: 'David Okafor', service: 'Real Estate Due Diligence', amount: 600, status: 'cancelled', startDate: '2024-03-08', endDate: '2024-03-09', dispute: false, notes: 'Client cancelled before work began' },
  { id: 'CTR-008', client: 'Lisa Warren', lawyer: 'Robert Keller', service: 'Contract Drafting & Review', amount: 299, status: 'active', startDate: '2024-03-09', endDate: null, dispute: false, notes: '' },
]

// Payments
export const payments = [
  { id: 'PAY-001', client: 'Alex Johnson', contract: 'CTR-001', amount: 299, method: 'Bank Transfer', status: 'paid', submittedAt: '2024-02-01', verifiedAt: '2024-02-02', proofFile: 'transfer_proof.pdf', transactionId: 'TXN-28471' },
  { id: 'PAY-002', client: 'Maria Garcia', contract: 'CTR-002', amount: 200, method: 'Credit Card', status: 'pending_verification', submittedAt: '2024-02-20', verifiedAt: null, proofFile: 'cc_receipt.pdf', transactionId: 'TXN-29102' },
  { id: 'PAY-003', client: 'Tom Bradley', contract: 'CTR-003', amount: 450, method: 'Bank Transfer', status: 'pending_verification', submittedAt: '2024-03-01', verifiedAt: null, proofFile: 'transfer_proof.pdf', transactionId: 'TXN-29831' },
  { id: 'PAY-004', client: 'Sophie Turner', contract: 'CTR-004', amount: 350, method: 'Bkash', status: 'wrong_credentials', submittedAt: '2024-03-10', verifiedAt: null, proofFile: 'bkash_screenshot.jpg', transactionId: 'TXN-30012' },
  { id: 'PAY-005', client: 'Lucas Brown', contract: 'CTR-005', amount: 199, method: 'Bank Transfer', status: 'paid', submittedAt: '2024-03-05', verifiedAt: '2024-03-05', proofFile: 'transfer_proof.pdf', transactionId: 'TXN-30105' },
  { id: 'PAY-006', client: 'Nina Patel', contract: 'CTR-006', amount: 800, method: 'Credit Card', status: 'paid', submittedAt: '2024-03-02', verifiedAt: '2024-03-02', proofFile: 'cc_receipt.pdf', transactionId: 'TXN-30201' },
  { id: 'PAY-007', client: 'Jason Kim', contract: 'CTR-007', amount: 600, method: 'Bank Transfer', status: 'refunded', submittedAt: '2024-03-08', verifiedAt: '2024-03-09', proofFile: 'transfer_proof.pdf', transactionId: 'TXN-30389' },
  { id: 'PAY-008', client: 'Lisa Warren', contract: 'CTR-008', amount: 299, method: 'Nagad', status: 'rejected', submittedAt: '2024-03-09', verifiedAt: null, proofFile: 'nagad_screenshot.jpg', transactionId: 'TXN-30421' },
]

// Dashboard analytics
export const revenueData = [
  { month: 'Oct', revenue: 12400, contracts: 31 },
  { month: 'Nov', revenue: 15800, contracts: 38 },
  { month: 'Dec', revenue: 11200, contracts: 28 },
  { month: 'Jan', revenue: 18900, contracts: 45 },
  { month: 'Feb', revenue: 22100, contracts: 54 },
  { month: 'Mar', revenue: 19600, contracts: 49 },
]

export const userGrowthData = [
  { month: 'Oct', clients: 210, lawyers: 18 },
  { month: 'Nov', clients: 280, lawyers: 24 },
  { month: 'Dec', clients: 320, lawyers: 29 },
  { month: 'Jan', clients: 390, lawyers: 35 },
  { month: 'Feb', clients: 470, lawyers: 41 },
  { month: 'Mar', clients: 528, lawyers: 48 },
]

export const recentActivities = [
  { id: 1, type: 'lawyer_approved', message: 'James Thornton was approved as a lawyer', time: '2 min ago' },
  { id: 2, type: 'payment_verified', message: 'Payment PAY-006 verified — $800', time: '18 min ago' },
  { id: 3, type: 'dispute_opened', message: 'New dispute on contract CTR-002', time: '1 hour ago' },
  { id: 4, type: 'service_flagged', message: 'Service "Divorce & Separation Guidance" flagged', time: '2 hours ago' },
  { id: 5, type: 'contract_created', message: 'New contract CTR-008 created', time: '3 hours ago' },
  { id: 6, type: 'lawyer_applied', message: 'Fatima Al-Hassan applied to become a lawyer', time: '5 hours ago' },
]
