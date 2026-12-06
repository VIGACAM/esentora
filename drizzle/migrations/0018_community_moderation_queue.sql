CREATE FUNCTION public.community_moderation_queue() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.admin_can('community','view') THEN RAISE EXCEPTION 'Acesso restrito'; END IF;
RETURN(SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) FROM(SELECT r.id,r.kind,r.reason,r.created_at,CASE r.kind WHEN 'profile' THEN coalesce((SELECT concat_ws(E'\n',cp.display_name,cp.headline,cp.bio,cp.skills,cp.interests) FROM public.community_profiles cp WHERE cp.user_id=r.target_id),'Perfil removido') WHEN 'topic' THEN coalesce((SELECT concat_ws(E'\n',t.title,t.body) FROM public.community_topics t WHERE t.id=r.target_id),'Debate removido') ELSE coalesce((SELECT c.body FROM public.community_comments c WHERE c.id=r.target_id),'Resposta removida') END AS content FROM public.community_reports r WHERE r.state='open' ORDER BY r.created_at,r.id LIMIT 100)x); END $$;
REVOKE ALL ON FUNCTION public.community_moderation_queue() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.community_moderation_queue() TO authenticated;
CREATE OR REPLACE FUNCTION public.community_connect(target uuid, operation text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE c public.community_connections; BEGIN
IF NOT public.member_account_active() OR target=auth.uid() THEN RAISE EXCEPTION 'Conta indisponível'; END IF;
IF operation<>'remove' AND (NOT EXISTS(SELECT 1 FROM public.community_profiles cp JOIN public.profiles p ON p.id=cp.user_id WHERE cp.user_id=auth.uid() AND cp.published AND NOT cp.moderated AND NOT p.suspended) OR NOT EXISTS(SELECT 1 FROM public.community_profiles cp JOIN public.profiles p ON p.id=cp.user_id WHERE cp.user_id=target AND cp.published AND NOT cp.moderated AND NOT p.suspended)) THEN RAISE EXCEPTION 'Perfil indisponível'; END IF;
IF operation='request' THEN INSERT INTO public.community_connections(sender_id,recipient_id) VALUES(auth.uid(),target) ON CONFLICT DO NOTHING;
ELSE SELECT * INTO c FROM public.community_connections WHERE least(sender_id,recipient_id)=least(auth.uid(),target) AND greatest(sender_id,recipient_id)=greatest(auth.uid(),target) FOR UPDATE;
IF c.id IS NULL THEN RAISE EXCEPTION 'Conexão não encontrada'; END IF;
IF operation='accept' AND c.recipient_id=auth.uid() AND c.state='pending' THEN UPDATE public.community_connections SET state='accepted' WHERE id=c.id;
ELSIF operation='remove' THEN DELETE FROM public.community_connections WHERE id=c.id;
ELSE RAISE EXCEPTION 'Operação inválida'; END IF; END IF; END $$;