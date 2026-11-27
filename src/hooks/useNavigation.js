// src/hooks/useNavigation.js
import { useMemo, useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  MessageSquare,
  Printer,
  FileSpreadsheet,
  Truck,
  Fuel,
} from 'lucide-react';

function parseUserSession(session) {
  const raw = String(session?.user?.beosztas || '').trim().toLowerCase();
  const isAdmin = raw === 'admin';

  const parts = raw.split(',');
  const team = (parts.at(0) || '').trim();
  const role = (parts.at(1) || '').trim();

  return { isAdmin, team, role, raw };
}

export function useNavigation(session) {
  const { isAdmin, team, role, raw } = parseUserSession(session);

  const tabs = useMemo(() => {
    const list = [];

    // 1. ADMIN FÜLEK
    if (isAdmin) {
      list.push(
        { id: 'workers', label: 'Dolgozók', icon: Users },
        { id: 'schedule', label: 'Beosztás', icon: Calendar },
        { id: 'km', label: 'Kilométer', icon: Truck },
        { id: 'tank', label: 'Tankolás', icon: Fuel },
        { id: 'print', label: 'Nyomtatás & Jelenléti', icon: Printer },
        { id: 'messages', label: 'Üzenet', icon: MessageSquare }
      );
      return list;
    }

    // 2. DOLGOZÓI FÜLEK (csoportfüggő)
    list.push({ id: 'schedule', label: 'Beosztás', icon: Calendar });

    // Futárok ('4', '04', vagy ha szerepel benne a 'futár' szó) és Iroda ('6', '06')
    const isCourier =
      team === '4' || team === '04' || raw.includes('futár') || raw.includes('futar');
    const isOffice = team === '6' || team === '06' || raw.includes('iroda');

    if (isCourier || isOffice) {
      list.push({ id: 'km', label: 'Kilométer', icon: Truck },
                { id: 'tank', label: 'Tankolás', icon: Fuel }
      );
    }

    // Iroda ('6') vagy műszakvezető látja a jelenléti fület is
    const isShiftLeader = role === 'műszakvezető' || role === 'muszakvezeto';
    if (isOffice || isShiftLeader) {
      list.push({ id: 'attendance', label: 'Jelenléti', icon: FileSpreadsheet });
    }

    // Mindenki látja az üzeneteket
    list.push({ id: 'messages', label: 'Üzenet', icon: MessageSquare });

    return list;
  }, [isAdmin, team, role, raw]);

  const [activeTab, setActiveTab] = useState('schedule');

  useEffect(() => {
    if (tabs.length > 0 && !tabs.some((t) => t.id === activeTab)) {
      setActiveTab(tabs.at(0).id);
    }
  }, [tabs, activeTab]);

  return {
    tabs,
    activeTab,
    setActiveTab,
    userGroup: { isAdmin, team, role },
  };
}
