import React, { useMemo, useState } from 'react';
import { Text } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api } from '../../api/endpoints';
import { ImageField } from '../../components/ImageField';
import { MemberForm } from '../../components/MemberForm';
import { Button, ErrorState, Screen, SectionTitle } from '../../components/ui';
import { errorMessage } from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { notify } from '../../lib/dialog';
import { space, type } from '../../theme';
export default function MemberDetail() {
  const navigation = useNavigation();
  const { id, data } = useRoute().params ?? {};
  const member = useMemo(() => {
    try {
      return data ? JSON.parse(data) : undefined;
    } catch {
      return undefined;
    }
  }, [data]);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [card, setCard] = useState();
  const [cardBusy, setCardBusy] = useState(false);
  if (!member) return <ErrorState message="Open this member from the Members list." onRetry={() => navigation.goBack()} />;
  async function uploadCard(file) {
    setCard(file);
    setCardBusy(true);
    try {
      await api.uploadMemberIdCard({ member_id: id, card_image: file });
      toast.show('ID card uploaded');
    } catch (e) {
      setCard(undefined);
      notify('Could not upload the ID card', errorMessage(e));
    } finally {
      setCardBusy(false);
    }
  }
  return (
    <Screen>
      <Text style={[type.small, { marginBottom: space.md }]}>
        Edit the details and save. Leave the photos as they are to keep the current ones.
      </Text>
      <MemberForm
        initial={member}
        submitLabel="Save changes"
        busy={busy}
        requireDocuments={false}
        onSubmit={async (values, files) => {
          setBusy(true);
          try {
            await api.updateMember({ ...values, ...files, member_id: id });
            toast.show('Member details saved');
            navigation.goBack();
          } catch (e) {
            notify('Could not save the changes', errorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
      />
      <SectionTitle>Member ID card</SectionTitle>
      <ImageField label="ID card image" file={card} existingPath={member.card_image} onChange={uploadCard} />
      {cardBusy ? <Button title="Uploading…" onPress={() => {}} loading /> : null}
    </Screen>
  );
}
