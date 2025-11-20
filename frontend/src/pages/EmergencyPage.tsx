import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import {
  AlertCircle,
  Phone,
  Plus,
  Trash2,
  Send,
  CheckCircle,
  Star,
} from 'lucide-react';
import type { EmergencyContact } from '@shared/types';
import { format } from 'date-fns';

const contactSchema = z.object({
  phoneNumber: z.string().min(10, 'Phone number must be at least 10 digits'),
  label: z.string().min(2, 'Label is required'),
  isPrimary: z.boolean().optional(),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function EmergencyPage() {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [notifying, setNotifying] = useState<string | null>(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      setLoading(true);
      const data = await api.getEmergencyContacts();
      setContacts(data);
    } catch (err) {
      setError('Failed to load emergency contacts');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ContactFormData) => {
    try {
      setError('');
      await api.createEmergencyContact({
        phoneNumber: data.phoneNumber,
        label: data.label,
        isPrimary: data.isPrimary || false,
      });
      setSuccess('Emergency contact added successfully!');
      setShowAddModal(false);
      reset();
      loadContacts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add contact');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this emergency contact?')) return;

    try {
      await api.deleteEmergencyContact(id);
      setSuccess('Contact deleted successfully!');
      loadContacts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete contact');
    }
  };

  const handleNotify = async (contact: EmergencyContact) => {
    if (!confirm(`Send emergency notification to ${contact.label}?`)) return;

    try {
      setNotifying(contact.id);
      setError('');
      await api.notifyEmergencyContact({
        contactId: contact.id,
        message: 'Emergency alert from SmartMCQ user',
      });
      setSuccess(`Notification sent to ${contact.label}!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send notification');
    } finally {
      setNotifying(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading emergency contacts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-lg p-8 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2">Emergency Contacts</h1>
            <p className="text-red-100 text-lg">
              Manage your emergency contacts and send quick notifications
            </p>
          </div>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-sm text-green-800">{success}</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Warning Banner */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-yellow-900">
            <p className="font-medium mb-1">Important Safety Information</p>
            <p className="text-yellow-800">
              Emergency contacts will receive SMS notifications when you use the emergency
              notification feature. Please ensure all phone numbers are accurate and that
              contacts are aware they may receive emergency alerts.
            </p>
          </div>
        </div>
      </div>

      {/* Add Contact Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Emergency Contact
        </button>
      </div>

      {/* Contacts List */}
      {contacts.length === 0 ? (
        <div className="card text-center py-12">
          <Phone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No emergency contacts</h3>
          <p className="text-gray-600 mb-6">
            Add your first emergency contact to enable quick notifications
          </p>
          <button onClick={() => setShowAddModal(true)} className="btn-primary inline-block">
            Add Emergency Contact
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {contacts.map((contact) => (
            <div key={contact.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-6 h-6 text-red-600" />
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{contact.label}</h3>
                    {contact.isPrimary && (
                      <span className="badge bg-yellow-100 text-yellow-700 flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        Primary
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{contact.phoneNumber}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Added {format(new Date(contact.createdAt), 'MMM d, yyyy')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleNotify(contact)}
                    disabled={notifying === contact.id}
                    className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {notifying === contact.id ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Notify
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleDelete(contact.id)}
                    className="p-2 hover:bg-red-50 rounded text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Contact Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Add Emergency Contact</h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Name/Label
                </label>
                <input
                  {...register('label')}
                  className="input"
                  placeholder="e.g., Mom, Dad, Emergency Services"
                />
                {errors.label && (
                  <p className="mt-1 text-sm text-red-600">{errors.label.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  {...register('phoneNumber')}
                  type="tel"
                  className="input"
                  placeholder="+1 (555) 123-4567"
                />
                {errors.phoneNumber && (
                  <p className="mt-1 text-sm text-red-600">{errors.phoneNumber.message}</p>
                )}
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    {...register('isPrimary')}
                    type="checkbox"
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">Set as primary contact</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-primary flex-1">
                  Add Contact
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    reset();
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Phone className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-1">How Emergency Notifications Work</p>
            <ul className="list-disc list-inside space-y-1 text-blue-800">
              <li>Click "Notify" to send an SMS to the contact immediately</li>
              <li>Primary contacts receive priority in emergency situations</li>
              <li>All notifications include your account information</li>
              <li>Use responsibly - only for genuine emergencies</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
