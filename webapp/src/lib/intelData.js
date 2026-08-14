export const EMPTY_EQUIPMENT = {
  id: '',
  name: '',
  type: 'Plant', // Plant, Vehicle, Lifting, etc.
  ownership: 'Owned', // Owned, Hired
  costPerDay: '',
  utilisation: '',
  projectAssigned: '',
  maintenanceDue: '',
  status: 'Active',
  certs: {
    'Registration': '',
    'Insurance': '',
    'Inspection': '',
    'Calibration': '',
    'Service': ''
  }
};

export const EMPTY_CREW = {
  id: '',
  name: '',
  workersCount: '',
  dailyRate: '',
  productivityTarget: '',
  productivityActual: '',
  projectAssigned: '',
  attendance: '',
  status: 'On target'
};

export const EMPTY_EMPLOYEE = {
  id: '',
  name: '',
  role: '',
  crewId: '', // Optional: Assign to a crew
  color: '#1E6B3C', // Default avatar color
  certs: {
    'Medical': '',
    'Working at Heights': '',
    'First Aid': '',
    'Operator Licence': '',
    'Induction': ''
  }
};
