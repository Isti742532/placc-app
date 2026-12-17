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
import { parseWorkerRole } from '../utils/workerUtils';

export function useNavigation(session) {
  const { isAdmin, teamCode, displayRole, isFutar, isIroda } = parseWorkerRole(session?.user);

  const tabs = useMemo(() => {
    // 1. ADMIN FÜLEK
    if (isAdmin) {
      return [
        { id: 'workers', label: 'Dolgozók', icon: Users },
        { id: 'schedule', label: 'Beosztás', icon: Calendar },
        { id: 'km', label: 'Kilométer', icon: Truck },
        { id: 'tank', label: 'Tankolás', icon: Fuel },
        { id: 'print', label: 'Nyomtatás & Jelenléti', icon: Printer },
        { id: 'messages', label: 'Üzenet', icon: MessageSquare },
      ];
    }

    // 2. DOLGOZÓI FÜLEK
    const list = [{ id: 'schedule', label: 'Beosztás', icon: Calendar }];

    if (isFutar || isIroda) {
      list.push(
        { id: 'km', label: 'Kilométer', icon: Truck },
        { id: 'tank', label: 'Tankolás', icon: Fuel }
      );
    }

    // Minden dolgozó látja a saját jelenléti ívét (Iroda pedig mindenkiét)
    list.push({ id: 'attendance', label: 'Jelenléti', icon: FileSpreadsheet });

    // Mindenki látja az üzeneteket
    list.push({ id: 'messages', label: 'Üzenet', icon: MessageSquare });

    return list;
  }, [isAdmin, isFutar, isIroda]);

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
    userGroup: { isAdmin, team: teamCode, role: displayRole },
  };
}
