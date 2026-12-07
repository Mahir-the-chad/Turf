import { FormEvent, useState } from 'react';
import { Check, Copy, Send } from 'lucide-react';
import { TeamRegistration, TournamentConfig } from '../types';

interface RegisterTabProps {
  config: TournamentConfig;
  onRegisterTeam: (registration: TeamRegistration) => Promise<void>;
}

export function RegisterTab({ config, onRegisterTeam }: RegisterTabProps) {
  const [teamName, setTeamName] = useState('');
  const [captainName, setCaptainName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [squadSize, setSquadSize] = useState<7 | 8>(8);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(config.upiId);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = config.upiId;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedTeam = teamName.trim();
    const trimmedCaptain = captainName.trim();
    const trimmedPhone = whatsappNumber.trim();

    if (!trimmedTeam || !trimmedCaptain || !trimmedPhone) {
      setError('Please fill in Team Name, Captain Name, and WhatsApp Number.');
      return;
    }

    const digitsOnly = trimmedPhone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setError('Please enter a valid 10-digit WhatsApp number.');
      return;
    }

    const registration: TeamRegistration = {
      id: `reg_${Date.now()}`,
      teamName: trimmedTeam,
      captainName: trimmedCaptain,
      whatsappNumber: trimmedPhone,
      squadSize,
      createdAt: new Date().toISOString(),
    };

    const message = [
      `*${config.name} — Team Registration*`,
      `Team Name: ${registration.teamName}`,
      `Captain: ${registration.captainName}`,
      `WhatsApp: ${registration.whatsappNumber}`,
      `Squad Size: ${registration.squadSize} Players`,
      `Entry Fee: ${config.entryFee} (UPI: ${config.upiId})`,
    ].join('\n');

    const waUrl = `https://wa.me/${config.organizerPhone}?text=${encodeURIComponent(
      message
    )}`;

    setSubmitting(true);
    try {
      await onRegisterTeam(registration);
      setSubmittedWaUrl(waUrl);
      setTeamName('');
      setCaptainName('');
      setWhatsappNumber('');
      setSquadSize(8);

      // Open WhatsApp link via anchor click without window.open
      const anchor = document.createElement('a');
      anchor.href = waUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    } catch {
      setError('Could not save registration. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-[#18181b] border border-zinc-800 p-5 space-y-4"
        noValidate
      >
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-zinc-100">Team Registration</h2>
          <p className="text-xs text-zinc-400">
            Entry Fee {config.entryFee} · Confirm slot via WhatsApp
          </p>
        </div>

        {/* Team Name */}
        <div>
          <label
            htmlFor="reg-team-name"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            Team Name
          </label>
          <input
            id="reg-team-name"
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="e.g. Borivali Strikers"
            className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            required
          />
        </div>

        {/* Captain Name */}
        <div>
          <label
            htmlFor="reg-captain-name"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            Captain Name
          </label>
          <input
            id="reg-captain-name"
            type="text"
            value={captainName}
            onChange={(e) => setCaptainName(e.target.value)}
            placeholder="Full name"
            className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            required
          />
        </div>

        {/* WhatsApp Number */}
        <div>
          <label
            htmlFor="reg-whatsapp"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            WhatsApp Number
          </label>
          <input
            id="reg-whatsapp"
            type="tel"
            inputMode="tel"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="10-digit mobile number"
            className="w-full min-h-[44px] rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 font-mono text-sm text-zinc-100 placeholder:font-sans placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            required
          />
        </div>

        {/* Squad Size */}
        <div>
          <span className="block text-xs font-medium text-zinc-300 mb-1.5">
            Squad Size
          </span>
          <div className="grid grid-cols-2 gap-3">
            {([7, 8] as const).map((size) => {
              const selected = squadSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSquadSize(size)}
                  className={`min-h-[44px] rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                    selected
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {size} Players
                </button>
              );
            })}
          </div>
        </div>

        {/* Copyable UPI ID Row */}
        <div className="flex items-center justify-between gap-3 rounded-lg bg-zinc-950 border border-zinc-800 p-4">
          <div className="min-w-0 space-y-0.5">
            <p className="text-[10px] font-medium text-zinc-400">UPI ID for Entry Fee</p>
            <p className="font-mono text-xs font-semibold text-zinc-100 truncate">
              {config.upiId}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyUpi}
            className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-100 transition-colors hover:bg-zinc-800 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-zinc-400" />
                <span>Copy UPI</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <p className="rounded-lg bg-rose-500/10 border border-rose-500/25 px-3.5 py-3 text-xs text-rose-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-60"
        >
          <Send className="h-4 w-4 shrink-0" />
          <span>{submitting ? 'Saving...' : 'Register & Send on WhatsApp'}</span>
        </button>
      </form>

      {submittedWaUrl && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-center space-y-3">
          <p className="text-xs font-medium text-emerald-300">
            Registration saved! Complete your confirmation on WhatsApp.
          </p>
          <a
            href={submittedWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
          >
            Open WhatsApp Message
          </a>
        </div>
      )}
    </div>
  );
}
