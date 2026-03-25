'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  LeaseData,
  WizardStep,
  WIZARD_STEPS,
  DEFAULT_APPLIANCES,
  DEFAULT_PAYMENT_METHODS,
  PROPERTY_TYPES,
} from '@/lib/types';
import { OHIO_TOOLTIPS } from '@/lib/ohio-clauses';
import { createDefaultLease } from '@/lib/defaults';
import { saveLeaseToStorage, getAllLeases, deleteLeaseFromStorage } from '@/lib/storage';
import { generateLeaseHTML } from '@/lib/generate-lease';

/* ─── Tooltip Component ─── */
function Tooltip({ tipKey }: { tipKey: string }) {
  const [show, setShow] = useState(false);
  const text = OHIO_TOOLTIPS[tipKey];
  if (!text) return null;
  return (
    <span className="relative inline-block ml-1">
      <button
        type="button"
        className="inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold rounded-full bg-indigo-600 text-white hover:bg-indigo-500 cursor-help"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onClick={() => setShow(!show)}
        aria-label="Ohio law information"
      >
        ?
      </button>
      {show && (
        <div className="absolute z-50 bottom-6 left-1/2 -translate-x-1/2 w-72 p-3 text-xs bg-gray-800 text-gray-200 rounded-lg shadow-xl border border-gray-700 animate-in">
          {text}
        </div>
      )}
    </span>
  );
}

/* ─── Input Components ─── */
function FormField({
  label,
  tooltip,
  children,
  required,
}: {
  label: string;
  tooltip?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-300 mb-1">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
        {tooltip && <Tooltip tipKey={tooltip} />}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  'w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition';
const selectClass =
  'w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition appearance-none';
const textareaClass =
  'w-full rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition resize-y min-h-[80px]';

/* ─── Step Components ─── */
function Step1({ lease, update }: { lease: LeaseData; update: (data: Partial<LeaseData>) => void }) {
  const l = lease.landlord;
  const set = (field: string, value: string) =>
    update({ landlord: { ...l, [field]: value } });

  return (
    <div className="space-y-4">
      <FormField label="Landlord / Company Name" required>
        <input className={inputClass} value={l.name} onChange={e => set('name', e.target.value)} placeholder="John Smith or Smith Properties LLC" />
      </FormField>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Street Address" required>
          <input className={inputClass} value={l.address} onChange={e => set('address', e.target.value)} placeholder="123 Main St" />
        </FormField>
        <FormField label="City" required>
          <input className={inputClass} value={l.city} onChange={e => set('city', e.target.value)} placeholder="Columbus" />
        </FormField>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <FormField label="State">
          <input className={inputClass} value={l.state} onChange={e => set('state', e.target.value)} />
        </FormField>
        <FormField label="ZIP" required>
          <input className={inputClass} value={l.zip} onChange={e => set('zip', e.target.value)} placeholder="43215" />
        </FormField>
        <FormField label="Phone" required>
          <input className={inputClass} type="tel" value={l.phone} onChange={e => set('phone', e.target.value)} placeholder="(614) 555-0100" />
        </FormField>
      </div>
      <FormField label="Email" required>
        <input className={inputClass} type="email" value={l.email} onChange={e => set('email', e.target.value)} placeholder="landlord@example.com" />
      </FormField>
      <div className="border-t border-gray-800 pt-4 mt-4">
        <h4 className="text-sm font-medium text-gray-400 mb-3">Emergency Contact</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Contact Name">
            <input className={inputClass} value={l.emergencyContact} onChange={e => set('emergencyContact', e.target.value)} placeholder="Emergency contact name" />
          </FormField>
          <FormField label="Contact Phone">
            <input className={inputClass} type="tel" value={l.emergencyPhone} onChange={e => set('emergencyPhone', e.target.value)} placeholder="(614) 555-0199" />
          </FormField>
        </div>
      </div>
    </div>
  );
}

function Step2({ lease, update }: { lease: LeaseData; update: (data: Partial<LeaseData>) => void }) {
  const p = lease.property;
  const set = (field: string, value: unknown) =>
    update({ property: { ...p, [field]: value } });

  const toggleAppliance = (app: string) => {
    const apps = p.appliances.includes(app)
      ? p.appliances.filter(a => a !== app)
      : [...p.appliances, app];
    set('appliances', apps);
  };

  return (
    <div className="space-y-4">
      <FormField label="Property Address" required>
        <input className={inputClass} value={p.address} onChange={e => set('address', e.target.value)} placeholder="456 Oak Avenue" />
      </FormField>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <FormField label="City" required>
          <input className={inputClass} value={p.city} onChange={e => set('city', e.target.value)} placeholder="Columbus" />
        </FormField>
        <FormField label="State">
          <input className={inputClass} value={p.state} onChange={e => set('state', e.target.value)} />
        </FormField>
        <FormField label="ZIP" required>
          <input className={inputClass} value={p.zip} onChange={e => set('zip', e.target.value)} placeholder="43215" />
        </FormField>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Unit Number">
          <input className={inputClass} value={p.unitNumber} onChange={e => set('unitNumber', e.target.value)} placeholder="Apt 2B (leave blank if N/A)" />
        </FormField>
        <FormField label="Property Type" required>
          <select className={selectClass} value={p.propertyType} onChange={e => set('propertyType', e.target.value)}>
            {PROPERTY_TYPES.map(pt => (
              <option key={pt.value} value={pt.value}>{pt.label}</option>
            ))}
          </select>
        </FormField>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Bedrooms" required>
          <input className={inputClass} type="number" min={0} max={20} value={p.bedrooms} onChange={e => set('bedrooms', parseInt(e.target.value) || 0)} />
        </FormField>
        <FormField label="Bathrooms" required>
          <input className={inputClass} type="number" min={0} max={20} step={0.5} value={p.bathrooms} onChange={e => set('bathrooms', parseFloat(e.target.value) || 0)} />
        </FormField>
      </div>

      <div>
        <span className="block text-sm font-medium text-gray-300 mb-2">Included Appliances</span>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_APPLIANCES.map(app => (
            <button
              key={app}
              type="button"
              onClick={() => toggleAppliance(app)}
              className={`px-3 py-1.5 text-xs rounded-full border transition ${
                p.appliances.includes(app)
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              {app}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={p.parkingIncluded}
              onChange={e => set('parkingIncluded', e.target.checked)}
              className="rounded bg-gray-800 border-gray-700 text-indigo-600 focus:ring-indigo-500"
            />
            Parking Included
          </label>
          {p.parkingIncluded && (
            <div className="mt-2">
              <FormField label="Number of Spots">
                <input className={inputClass} type="number" min={1} max={10} value={p.parkingSpots} onChange={e => set('parkingSpots', parseInt(e.target.value) || 1)} />
              </FormField>
            </div>
          )}
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-300">
          <input
            type="checkbox"
            checked={p.storageIncluded}
            onChange={e => set('storageIncluded', e.target.checked)}
            className="rounded bg-gray-800 border-gray-700 text-indigo-600 focus:ring-indigo-500"
          />
          Storage Included
        </label>
      </div>
    </div>
  );
}

function Step3({ lease, update }: { lease: LeaseData; update: (data: Partial<LeaseData>) => void }) {
  const t = lease.tenant;

  const setTenants = (tenants: { name: string }[]) => update({ tenant: { ...t, tenants } });
  const setOccupants = (occupants: { name: string }[]) => update({ tenant: { ...t, occupants } });
  const set = (field: string, value: string) => update({ tenant: { ...t, [field]: value } });

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-300">Tenant(s) on Lease <span className="text-red-400">*</span></span>
          <button
            type="button"
            onClick={() => setTenants([...t.tenants, { name: '' }])}
            className="text-xs text-indigo-400 hover:text-indigo-300"
          >
            + Add Tenant
          </button>
        </div>
        <div className="space-y-2">
          {t.tenants.map((tenant, i) => (
            <div key={i} className="flex gap-2">
              <input
                className={inputClass}
                value={tenant.name}
                onChange={e => {
                  const updated = [...t.tenants];
                  updated[i] = { name: e.target.value };
                  setTenants(updated);
                }}
                placeholder={`Tenant ${i + 1} full legal name`}
              />
              {t.tenants.length > 1 && (
                <button
                  type="button"
                  onClick={() => setTenants(t.tenants.filter((_, j) => j !== i))}
                  className="px-2 text-red-400 hover:text-red-300 text-sm"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-300">Additional Occupants (not on lease)</span>
          <button
            type="button"
            onClick={() => setOccupants([...t.occupants, { name: '' }])}
            className="text-xs text-indigo-400 hover:text-indigo-300"
          >
            + Add Occupant
          </button>
        </div>
        {t.occupants.length === 0 && (
          <p className="text-xs text-gray-500">No additional occupants. Click above to add.</p>
        )}
        <div className="space-y-2">
          {t.occupants.map((occ, i) => (
            <div key={i} className="flex gap-2">
              <input
                className={inputClass}
                value={occ.name}
                onChange={e => {
                  const updated = [...t.occupants];
                  updated[i] = { name: e.target.value };
                  setOccupants(updated);
                }}
                placeholder={`Occupant ${i + 1} name`}
              />
              <button
                type="button"
                onClick={() => setOccupants(t.occupants.filter((_, j) => j !== i))}
                className="px-2 text-red-400 hover:text-red-300 text-sm"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-800 pt-4 mt-4">
        <h4 className="text-sm font-medium text-gray-400 mb-3">Tenant Emergency Contact</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Contact Name">
            <input className={inputClass} value={t.emergencyContact} onChange={e => set('emergencyContact', e.target.value)} placeholder="Emergency contact name" />
          </FormField>
          <FormField label="Contact Phone">
            <input className={inputClass} type="tel" value={t.emergencyPhone} onChange={e => set('emergencyPhone', e.target.value)} placeholder="(614) 555-0199" />
          </FormField>
        </div>
      </div>
    </div>
  );
}

function Step4({ lease, update }: { lease: LeaseData; update: (data: Partial<LeaseData>) => void }) {
  const tm = lease.terms;
  const set = (field: string, value: unknown) =>
    update({ terms: { ...tm, [field]: value } });

  const togglePayment = (method: string) => {
    const methods = tm.paymentMethods.includes(method)
      ? tm.paymentMethods.filter(m => m !== method)
      : [...tm.paymentMethods, method];
    set('paymentMethods', methods);
  };

  return (
    <div className="space-y-4">
      <FormField label="Lease Type" required>
        <select className={selectClass} value={tm.leaseType} onChange={e => set('leaseType', e.target.value)}>
          <option value="fixed">Fixed Term</option>
          <option value="month-to-month">Month-to-Month</option>
        </select>
      </FormField>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Start Date" required>
          <input className={inputClass} type="date" value={tm.startDate} onChange={e => set('startDate', e.target.value)} />
        </FormField>
        {tm.leaseType === 'fixed' && (
          <FormField label="End Date" required>
            <input className={inputClass} type="date" value={tm.endDate} onChange={e => set('endDate', e.target.value)} />
          </FormField>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Monthly Rent ($)" required>
          <input className={inputClass} type="number" min={0} step={0.01} value={tm.monthlyRent || ''} onChange={e => set('monthlyRent', parseFloat(e.target.value) || 0)} placeholder="1200" />
        </FormField>
        <FormField label="Rent Due Day" required>
          <input className={inputClass} type="number" min={1} max={28} value={tm.rentDueDay} onChange={e => set('rentDueDay', parseInt(e.target.value) || 1)} />
        </FormField>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Grace Period (days)" tooltip="gracePeriod">
          <input className={inputClass} type="number" min={0} max={30} value={tm.gracePeriodDays} onChange={e => set('gracePeriodDays', parseInt(e.target.value) || 0)} />
        </FormField>
        <FormField label="Late Fee ($)" tooltip="lateFee">
          <input className={inputClass} type="number" min={0} step={0.01} value={tm.lateFeeAmount || ''} onChange={e => set('lateFeeAmount', parseFloat(e.target.value) || 0)} placeholder="50" />
        </FormField>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Security Deposit ($)" tooltip="securityDeposit" required>
          <input className={inputClass} type="number" min={0} step={0.01} value={tm.securityDeposit || ''} onChange={e => set('securityDeposit', parseFloat(e.target.value) || 0)} placeholder="1200" />
        </FormField>
        <FormField label="Deposit Held At" tooltip="depositLocation" required>
          <input className={inputClass} value={tm.depositLocation} onChange={e => set('depositLocation', e.target.value)} placeholder="First National Bank, Columbus OH" />
        </FormField>
      </div>

      <div>
        <span className="block text-sm font-medium text-gray-300 mb-2">Accepted Payment Methods</span>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_PAYMENT_METHODS.map(method => (
            <button
              key={method}
              type="button"
              onClick={() => togglePayment(method)}
              className={`px-3 py-1.5 text-xs rounded-full border transition ${
                tm.paymentMethods.includes(method)
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              {method}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Step5({ lease, update }: { lease: LeaseData; update: (data: Partial<LeaseData>) => void }) {
  const r = lease.rules;
  const set = (field: string, value: unknown) =>
    update({ rules: { ...r, [field]: value } });

  return (
    <div className="space-y-4">
      <div className="p-4 bg-gray-900 rounded-lg border border-gray-800">
        <label className="flex items-center gap-2 text-sm text-gray-300 mb-3">
          <input
            type="checkbox"
            checked={r.petsAllowed}
            onChange={e => set('petsAllowed', e.target.checked)}
            className="rounded bg-gray-800 border-gray-700 text-indigo-600 focus:ring-indigo-500"
          />
          Pets Allowed
          <Tooltip tipKey="petPolicy" />
        </label>
        {r.petsAllowed && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
            <FormField label="Pet Deposit ($)">
              <input className={inputClass} type="number" min={0} step={0.01} value={r.petDeposit || ''} onChange={e => set('petDeposit', parseFloat(e.target.value) || 0)} placeholder="250" />
            </FormField>
            <FormField label="Monthly Pet Rent ($)">
              <input className={inputClass} type="number" min={0} step={0.01} value={r.monthlyPetRent || ''} onChange={e => set('monthlyPetRent', parseFloat(e.target.value) || 0)} placeholder="25" />
            </FormField>
            <FormField label="Pet Restrictions">
              <input className={inputClass} value={r.petRestrictions} onChange={e => set('petRestrictions', e.target.value)} placeholder="Max 2 pets, 50lb limit" />
            </FormField>
          </div>
        )}
      </div>

      <div className="p-4 bg-gray-900 rounded-lg border border-gray-800">
        <label className="flex items-center gap-2 text-sm text-gray-300 mb-3">
          <input
            type="checkbox"
            checked={r.smokingAllowed}
            onChange={e => set('smokingAllowed', e.target.checked)}
            className="rounded bg-gray-800 border-gray-700 text-indigo-600 focus:ring-indigo-500"
          />
          Smoking Allowed
          <Tooltip tipKey="smokingPolicy" />
        </label>
        {!r.smokingAllowed && (
          <FormField label="No-Smoking Policy Details">
            <textarea className={textareaClass} value={r.smokingDetails} onChange={e => set('smokingDetails', e.target.value)} />
          </FormField>
        )}
      </div>

      <FormField label="Guest Policy">
        <textarea className={textareaClass} value={r.guestPolicy} onChange={e => set('guestPolicy', e.target.value)} />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Quiet Hours Start">
          <input className={inputClass} type="time" value={r.quietHoursStart} onChange={e => set('quietHoursStart', e.target.value)} />
        </FormField>
        <FormField label="Quiet Hours End">
          <input className={inputClass} type="time" value={r.quietHoursEnd} onChange={e => set('quietHoursEnd', e.target.value)} />
        </FormField>
      </div>

      <FormField label="Maintenance Responsibilities">
        <textarea className={textareaClass} value={r.maintenanceResponsibility} onChange={e => set('maintenanceResponsibility', e.target.value)} />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Lawn Care Responsibility">
          <select className={selectClass} value={r.lawnCare} onChange={e => set('lawnCare', e.target.value)}>
            <option value="landlord">Landlord</option>
            <option value="tenant">Tenant</option>
          </select>
        </FormField>
        <FormField label="Snow Removal Responsibility">
          <select className={selectClass} value={r.snowRemoval} onChange={e => set('snowRemoval', e.target.value)}>
            <option value="landlord">Landlord</option>
            <option value="tenant">Tenant</option>
          </select>
        </FormField>
      </div>

      <div className="p-4 bg-gray-900 rounded-lg border border-gray-800">
        <label className="flex items-center gap-2 text-sm text-gray-300">
          <input
            type="checkbox"
            checked={r.sublettingAllowed}
            onChange={e => set('sublettingAllowed', e.target.checked)}
            className="rounded bg-gray-800 border-gray-700 text-indigo-600 focus:ring-indigo-500"
          />
          Subletting Allowed (with written consent)
          <Tooltip tipKey="subletting" />
        </label>
      </div>
    </div>
  );
}

function Step6({ lease, update }: { lease: LeaseData; update: (data: Partial<LeaseData>) => void }) {
  const u = lease.utilities;
  const set = (field: string, value: string) =>
    update({ utilities: { ...u, [field]: value } });

  const utilities: { key: keyof typeof u; label: string }[] = [
    { key: 'electric', label: 'Electric' },
    { key: 'gas', label: 'Gas' },
    { key: 'waterSewer', label: 'Water / Sewer' },
    { key: 'trash', label: 'Trash' },
    { key: 'internet', label: 'Internet' },
    { key: 'cable', label: 'Cable' },
  ];

  return (
    <div className="space-y-2">
      <p className="text-sm text-gray-400 mb-4">
        For each utility, select who is responsible for payment.
      </p>
      <div className="space-y-3">
        {utilities.map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between p-3 bg-gray-900 rounded-lg border border-gray-800">
            <span className="text-sm font-medium text-gray-300">{label}</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => set(key, 'landlord')}
                className={`px-3 py-1 text-xs rounded-lg border transition ${
                  u[key] === 'landlord'
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                }`}
              >
                Landlord (included)
              </button>
              <button
                type="button"
                onClick={() => set(key, 'tenant')}
                className={`px-3 py-1 text-xs rounded-lg border transition ${
                  u[key] === 'tenant'
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                }`}
              >
                Tenant pays
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Step7({ lease, update }: { lease: LeaseData; update: (data: Partial<LeaseData>) => void }) {
  const o = lease.ohioDisclosures;
  const set = (field: string, value: unknown) =>
    update({ ohioDisclosures: { ...o, [field]: value } });

  return (
    <div className="space-y-4">
      <div className="p-4 bg-indigo-950/50 rounded-lg border border-indigo-900">
        <p className="text-sm text-indigo-300 mb-1 font-medium">Ohio-Required Statutory Clauses</p>
        <p className="text-xs text-indigo-400">
          The following Ohio statutory clauses will be automatically included in your lease and cannot be omitted.
          They are required by Ohio law for all residential rental agreements.
        </p>
        <ul className="mt-3 space-y-1.5 text-xs text-gray-400">
          <li>Landlord Obligations (ORC &sect; 5321.04)</li>
          <li>Tenant Obligations (ORC &sect; 5321.05)</li>
          <li>Security Deposit Rules (ORC &sect; 5321.16)</li>
          <li>Landlord Remedies / Termination (ORC &sect; 5321.17)</li>
          <li>Tenant Remedies / Rent Escrow (ORC &sect; 5321.07)</li>
          <li>Right of Entry (ORC &sect; 5321.04(B))</li>
        </ul>
      </div>

      <div className="border-t border-gray-800 pt-4">
        <h4 className="text-sm font-medium text-gray-300 mb-3">Lead-Based Paint Disclosure <Tooltip tipKey="leadPaint" /></h4>
        <label className="flex items-center gap-2 text-sm text-gray-300 mb-3">
          <input
            type="checkbox"
            checked={o.buildingPreYear1978}
            onChange={e => set('buildingPreYear1978', e.target.checked)}
            className="rounded bg-gray-800 border-gray-700 text-indigo-600 focus:ring-indigo-500"
          />
          Building was constructed before 1978
        </label>
        {o.buildingPreYear1978 && (
          <div className="space-y-3 ml-6">
            <label className="flex items-center gap-2 text-sm text-gray-300">
              <input
                type="checkbox"
                checked={o.leadPaintKnown}
                onChange={e => set('leadPaintKnown', e.target.checked)}
                className="rounded bg-gray-800 border-gray-700 text-indigo-600 focus:ring-indigo-500"
              />
              Known lead-based paint or hazards present
            </label>
            {o.leadPaintKnown && (
              <FormField label="Describe known lead paint hazards">
                <textarea className={textareaClass} value={o.leadPaintDisclosure} onChange={e => set('leadPaintDisclosure', e.target.value)} placeholder="Describe known hazards..." />
              </FormField>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-gray-800 pt-4">
        <h4 className="text-sm font-medium text-gray-300 mb-3">Carbon Monoxide Detectors <Tooltip tipKey="carbonMonoxide" /></h4>
        <label className="flex items-center gap-2 text-sm text-gray-300">
          <input
            type="checkbox"
            checked={o.carbonMonoxideDetectors}
            onChange={e => set('carbonMonoxideDetectors', e.target.checked)}
            className="rounded bg-gray-800 border-gray-700 text-indigo-600 focus:ring-indigo-500"
          />
          Carbon monoxide detectors are installed
        </label>
      </div>

      <div className="border-t border-gray-800 pt-4">
        <h4 className="text-sm font-medium text-gray-300 mb-3">Mold Disclosure <Tooltip tipKey="mold" /></h4>
        <FormField label="Mold disclosure statement (if applicable)">
          <textarea className={textareaClass} value={o.moldDisclosure} onChange={e => set('moldDisclosure', e.target.value)} placeholder="Describe any known mold issues or leave blank if none..." />
        </FormField>
      </div>
    </div>
  );
}

function Step8({ lease, update }: { lease: LeaseData; update: (data: Partial<LeaseData>) => void }) {
  const a = lease.additional;
  const set = (field: string, value: unknown) =>
    update({ additional: { ...a, [field]: value } });

  return (
    <div className="space-y-4">
      <FormField label="Custom Clauses / Additional Terms">
        <textarea
          className={textareaClass + ' min-h-[150px]'}
          value={a.customClauses}
          onChange={e => set('customClauses', e.target.value)}
          placeholder="Enter any additional terms, conditions, or clauses you want included in the lease..."
        />
      </FormField>

      <div className="p-4 bg-gray-900 rounded-lg border border-gray-800">
        <label className="flex items-center gap-2 text-sm text-gray-300">
          <input
            type="checkbox"
            checked={a.moveInInspection}
            onChange={e => set('moveInInspection', e.target.checked)}
            className="rounded bg-gray-800 border-gray-700 text-indigo-600 focus:ring-indigo-500"
          />
          Include Move-In / Move-Out Inspection Checklist
        </label>
        <p className="text-xs text-gray-500 mt-1 ml-6">
          A printable checklist addendum documenting the condition of the property at move-in and move-out.
        </p>
      </div>

      <FormField label="Key / Access Details">
        <textarea
          className={textareaClass}
          value={a.keyDetails}
          onChange={e => set('keyDetails', e.target.value)}
          placeholder="Number of keys provided, access codes, lockbox information, garage door opener, etc."
        />
      </FormField>
    </div>
  );
}

/* ─── Main App ─── */
export default function LeaseBuilderApp() {
  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [lease, setLease] = useState<LeaseData>(createDefaultLease);
  const [savedLeases, setSavedLeases] = useState<LeaseData[]>([]);
  const [showSavedLeases, setShowSavedLeases] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [leaseNameInput, setLeaseNameInput] = useState('');
  const [showNamePrompt, setShowNamePrompt] = useState(false);

  useEffect(() => {
    setSavedLeases(getAllLeases());
  }, []);

  const updateLease = useCallback((data: Partial<LeaseData>) => {
    setLease(prev => ({ ...prev, ...data }));
  }, []);

  const goNext = () => {
    if (currentStep < 8) setCurrentStep((currentStep + 1) as WizardStep);
  };
  const goPrev = () => {
    if (currentStep > 1) setCurrentStep((currentStep - 1) as WizardStep);
  };
  const goToStep = (step: WizardStep) => setCurrentStep(step);

  const handleSave = () => {
    if (!lease.name) {
      setLeaseNameInput(
        lease.property.address
          ? `${lease.property.address}${lease.property.unitNumber ? ' ' + lease.property.unitNumber : ''}`
          : ''
      );
      setShowNamePrompt(true);
      return;
    }
    doSave(lease.name);
  };

  const doSave = (name: string) => {
    const updated = { ...lease, name };
    setLease(updated);
    saveLeaseToStorage(updated);
    setSavedLeases(getAllLeases());
    setShowNamePrompt(false);
    setSaveMessage('Lease saved!');
    setTimeout(() => setSaveMessage(''), 2000);
  };

  const handleLoad = (id: string) => {
    const loaded = savedLeases.find(l => l.id === id);
    if (loaded) {
      setLease(loaded);
      setCurrentStep(1);
      setShowSavedLeases(false);
    }
  };

  const handleDelete = (id: string) => {
    deleteLeaseFromStorage(id);
    setSavedLeases(getAllLeases());
  };

  const handleNew = () => {
    setLease(createDefaultLease());
    setCurrentStep(1);
    setShowSavedLeases(false);
  };

  const handleGenerate = () => {
    const html = generateLeaseHTML(lease);
    const w = window.open('', '_blank');
    if (w) {
      w.document.write(html);
      w.document.close();
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1: return <Step1 lease={lease} update={updateLease} />;
      case 2: return <Step2 lease={lease} update={updateLease} />;
      case 3: return <Step3 lease={lease} update={updateLease} />;
      case 4: return <Step4 lease={lease} update={updateLease} />;
      case 5: return <Step5 lease={lease} update={updateLease} />;
      case 6: return <Step6 lease={lease} update={updateLease} />;
      case 7: return <Step7 lease={lease} update={updateLease} />;
      case 8: return <Step8 lease={lease} update={updateLease} />;
    }
  };

  const stepInfo = WIZARD_STEPS.find(s => s.step === currentStep)!;

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              <span className="text-indigo-400">Lease</span>Builder
            </h1>
            <p className="text-xs text-gray-500">Free Ohio Lease Agreement Generator</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSavedLeases(!showSavedLeases)}
              className="px-3 py-1.5 text-xs rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700 transition"
            >
              {showSavedLeases ? 'Close' : `Saved (${savedLeases.length})`}
            </button>
            <button
              onClick={handleNew}
              className="px-3 py-1.5 text-xs rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700 transition"
            >
              New Lease
            </button>
          </div>
        </div>
      </header>

      {/* Name Prompt Modal */}
      {showNamePrompt && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-md animate-in">
            <h3 className="text-lg font-semibold text-white mb-2">Name This Lease</h3>
            <p className="text-sm text-gray-400 mb-4">Give this lease a name so you can find it later.</p>
            <input
              className={inputClass}
              value={leaseNameInput}
              onChange={e => setLeaseNameInput(e.target.value)}
              placeholder="e.g., 456 Oak Ave Apt 2B"
              autoFocus
              onKeyDown={e => {
                if (e.key === 'Enter' && leaseNameInput.trim()) doSave(leaseNameInput.trim());
              }}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowNamePrompt(false)}
                className="px-4 py-2 text-sm rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => leaseNameInput.trim() && doSave(leaseNameInput.trim())}
                className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Saved Leases Panel */}
        {showSavedLeases && (
          <div className="mb-6 p-4 bg-gray-900 border border-gray-800 rounded-xl animate-in">
            <h3 className="text-sm font-semibold text-white mb-3">Saved Leases</h3>
            {savedLeases.length === 0 ? (
              <p className="text-sm text-gray-500">No saved leases yet. Build one and save it!</p>
            ) : (
              <div className="space-y-2">
                {savedLeases.map(sl => (
                  <div key={sl.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-200">{sl.name || 'Unnamed Lease'}</p>
                      <p className="text-xs text-gray-500">
                        Updated {new Date(sl.updatedAt).toLocaleDateString()}
                        {sl.property.address && ` | ${sl.property.address}`}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleLoad(sl.id)}
                        className="px-3 py-1 text-xs rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition"
                      >
                        Load
                      </button>
                      <button
                        onClick={() => handleDelete(sl.id)}
                        className="px-3 py-1 text-xs rounded-lg bg-red-900/50 text-red-400 hover:bg-red-900 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step Indicator */}
        <div className="mb-6">
          <div className="flex gap-1 overflow-x-auto pb-2">
            {WIZARD_STEPS.map(({ step, title }) => (
              <button
                key={step}
                onClick={() => goToStep(step)}
                className={`flex-shrink-0 px-3 py-2 text-xs rounded-lg border transition whitespace-nowrap ${
                  step === currentStep
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-gray-900 border-gray-800 text-gray-500 hover:text-gray-300 hover:border-gray-700'
                }`}
              >
                <span className="font-mono mr-1">{step}.</span>
                <span className="hidden sm:inline">{title}</span>
              </button>
            ))}
          </div>
          {/* Progress bar */}
          <div className="mt-2 h-1 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${(currentStep / 8) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 animate-in">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">
              Step {currentStep}: {stepInfo.title}
            </h2>
            <p className="text-sm text-gray-500">{stepInfo.description}</p>
          </div>

          {renderStep()}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-800">
            <button
              onClick={goPrev}
              disabled={currentStep === 1}
              className="px-4 py-2 text-sm rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              Back
            </button>

            <div className="flex items-center gap-2">
              {saveMessage && (
                <span className="text-xs text-green-400 animate-in">{saveMessage}</span>
              )}
              <button
                onClick={handleSave}
                className="px-4 py-2 text-sm rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700 transition"
              >
                Save
              </button>
              {currentStep === 8 ? (
                <button
                  onClick={handleGenerate}
                  className="px-6 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 font-medium transition"
                >
                  Generate Lease
                </button>
              ) : (
                <button
                  onClick={goNext}
                  className="px-6 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 font-medium transition"
                >
                  Next
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 pb-8 text-center">
          <p className="text-xs text-gray-600">
            LeaseBuilder generates lease agreements based on Ohio Revised Code Chapter 5321.
            This tool is for informational purposes only and does not constitute legal advice.
            Consult an attorney for legal matters.
          </p>
        </footer>
      </div>
    </div>
  );
}
