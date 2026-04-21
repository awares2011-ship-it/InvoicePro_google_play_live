'use client';
import Link from 'next/link';
import { Edit2, Trash2, Download, Eye, Calendar, User, IndianRupee } from 'lucide-react';
import clsx from 'clsx';
import { formatCurrency, formatDate } from '@/lib/invoice';
import { TEMPLATE_COLORS, type Invoice } from '@/types';

interface Props {
  invoice: Invoice;
  onDelete: (id: string) => void;
  onDownload: (invoice: Invoice) => void;
}

const STATUS_CONFIG = {
  draft:   { label: 'Draft',   cls: 'badge-draft'   },
  sent:    { label: 'Sent',    cls: 'badge-sent'    },
  paid:    { label: 'Paid',    cls: 'badge-paid'    },
  overdue: { label: 'Overdue', cls: 'badge-overdue' },
};

export default function InvoiceCard({ invoice, onDelete, onDownload }: Props) {
  const status = STATUS_CONFIG[invoice.status] ?? STATUS_CONFIG.draft;
  const color  = TEMPLATE_COLORS.find(t => t.id === invoice.templateColor) ?? TEMPLATE_COLORS[0];

  return (
    <div className="card card-hover group relative overflow-hidden p-4">
      {/* Color accent strip */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
        style={{ background: `linear-gradient(180deg, ${color.gradient[0]}, ${color.gradient[1]})` }}
      />

      <div className="pl-3">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="font-mono text-[13px] font-bold text-[var(--color-brand)]">
                #{invoice.invoiceNumber}
              </span>
              <span className={clsx('badge', status.cls)}>{status.label}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[var(--color-text)] font-semibold text-sm truncate">
              <User className="w-3.5 h-3.5 text-[var(--color-muted)] shrink-0" />
              {invoice.clientName}
            </div>
          </div>

          {/* Amount */}
          <div className="text-right shrink-0">
            <p className="font-display font-bold text-base text-[var(--color-text)]">
              {formatCurrency(invoice.total, invoice.currency)}
            </p>
            <p className="text-[11px] text-[var(--color-muted)]">{invoice.currency}</p>
          </div>
        </div>

        {/* Dates */}
        <div className="flex items-center gap-3 text-[11px] text-[var(--color-muted)] mb-4">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {formatDate(invoice.date)}
          </span>
          {invoice.dueDate && (
            <>
              <span className="opacity-40">→</span>
              <span className="flex items-center gap-1">
                Due: {formatDate(invoice.dueDate)}
              </span>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href={`/create?edit=${invoice.id}`}
            className="btn btn-secondary py-1.5 px-3 text-xs gap-1.5"
          >
            <Edit2 className="w-3 h-3" />
            Edit
          </Link>
          <button
            onClick={() => onDownload(invoice)}
            className="btn btn-primary py-1.5 px-3 text-xs gap-1.5"
          >
            <Download className="w-3 h-3" />
            PDF
          </button>
          <button
            onClick={() => {
              if (confirm('Delete this invoice?')) onDelete(invoice.id);
            }}
            className="btn btn-danger py-1.5 px-3 text-xs gap-1.5 ml-auto"
          >
            <Trash2 className="w-3 h-3" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
