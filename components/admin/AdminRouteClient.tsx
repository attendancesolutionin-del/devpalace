'use client';

import React from 'react';
import { AdminWorkspace } from './AdminWorkspace';

const noop = () => undefined;

export default function AdminRouteClient() {
  return <AdminWorkspace onPublicDataChanged={noop} />;
}
