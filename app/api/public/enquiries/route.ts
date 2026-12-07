import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  EnquiryCreateInputSchema,
  type EnquiryRecord,
} from '@/lib/shared/schemas';
import { AuditRepository, EnquiryRepository } from '@/lib/server/jsonStore';
import { checkRateLimit } from '@/lib/server/auth';
import { getClientIp, handleApiError } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

// Public enquiry submission
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`enq:${ip}`, 6, 15 * 60 * 1000)) {
      return NextResponse.json(
        {
          error:
            'Too many enquiries submitted recently. Please wait a few minutes before trying again.',
        },
        { status: 429 },
      );
    }

    const parsed = EnquiryCreateInputSchema.parse(await request.json());
    // Honeypot silent acceptance
    if (parsed.website && parsed.website.trim().length > 0) {
      return NextResponse.json(
        {
          received: true,
          message:
            'Your enquiry has been received. Our team at Dev Palace will review your preferred date and confirm availability separately.',
        },
        { status: 201 },
      );
    }

    if (parsed.clientSubmissionId) {
      const dup = await EnquiryRepository.findByClientSubmissionId(parsed.clientSubmissionId);
      if (dup) {
        return NextResponse.json({
          received: true,
          enquiryId: dup.id,
          message:
            'Your enquiry has already been received. Our team at Dev Palace will confirm availability separately.',
        });
      }
    }

    const now = new Date().toISOString();
    const record: EnquiryRecord = {
      id: `enq_${crypto.randomUUID().slice(0, 12)}`,
      name: parsed.name,
      mobile: parsed.mobile,
      email: parsed.email || '',
      eventType: parsed.eventType,
      preferredDate: parsed.preferredDate || '',
      guestCount: parsed.guestCount || '',
      venuePreference: parsed.venuePreference || '',
      cateringPreference: parsed.cateringPreference || '',
      message: parsed.message || '',
      consentAccepted: true,
      status: 'new',
      internalNotes: '',
      clientSubmissionId: parsed.clientSubmissionId || '',
      createdAt: now,
      updatedAt: now,
      revision: 1,
    };

    await EnquiryRepository.create(record);
    await AuditRepository.append({
      actor: 'public-visitor',
      action: 'enquiry.create',
      resourceType: 'enquiry',
      resourceId: record.id,
      result: 'success',
      summary: `New ${record.eventType} enquiry received`,
    });

    return NextResponse.json(
      {
        received: true,
        enquiryId: record.id,
        message:
          'Your enquiry has been received. Note that this is an enquiry only — our team at Dev Palace will review your preferred date and confirm availability separately.',
      },
      { status: 201 },
    );
  } catch (err) {
    return handleApiError(err);
  }
}
