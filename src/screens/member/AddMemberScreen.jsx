import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { api } from '../../api/endpoints';
import { MemberForm } from '../../components/MemberForm';
import { Screen } from '../../components/ui';
import { useUser } from '../../context/AuthContext';
import { errorMessage } from '../../hooks/useApi';
import { useSubscription } from '../../hooks/useSubscription';
import { useToast } from '../../context/ToastContext';
import { notify } from '../../lib/dialog';
export default function AddMember() {
  const navigation = useNavigation();
  const user = useUser();
  const sub = useSubscription();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <Screen>
      <MemberForm
        submitLabel="Add member"
        busy={busy || sub.loading}
        requireDocuments
        onSubmit={async (values, files) => {
          if (!sub.currentId) return notify('No active plan', 'Subscribe to a plan before adding members.');
          setBusy(true);
          try {
            await api.addMember({ ...values, ...files, subcription_id: sub.currentId, user_id: user.id });
            toast.show('Member added to your plan');
            navigation.goBack();
          } catch (e) {
            notify('Could not add the member', errorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
      />
    </Screen>
  );
}
