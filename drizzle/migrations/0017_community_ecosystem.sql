CREATE TABLE public.community_profiles (user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE, display_name text NOT NULL DEFAULT '', headline text NOT NULL DEFAULT '', bio text NOT NULL DEFAULT '', skills text NOT NULL DEFAULT '', interests text NOT NULL DEFAULT '', published boolean NOT NULL DEFAULT false, moderated boolean NOT NULL DEFAULT false, updated_at timestamptz NOT NULL DEFAULT now(), CHECK(length(display_name)<=100 AND length(headline)<=160 AND length(bio)<=1600 AND length(skills)<=600 AND length(interests)<=600));
GRANT SELECT ON public.community_profiles TO authenticated;
GRANT ALL ON public.community_profiles TO service_role;
ALTER TABLE public.community_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY community_profile_read ON public.community_profiles FOR SELECT TO authenticated USING (user_id=auth.uid() OR (published AND NOT moderated AND public.member_account_active() AND EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=user_id AND NOT p.suspended)));
CREATE TABLE public.community_connections (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','accepted')), created_at timestamptz NOT NULL DEFAULT now(), CHECK(sender_id<>recipient_id));
CREATE UNIQUE INDEX community_connection_pair ON public.community_connections(least(sender_id,recipient_id),greatest(sender_id,recipient_id));
GRANT SELECT ON public.community_connections TO authenticated;
GRANT ALL ON public.community_connections TO service_role;
ALTER TABLE public.community_connections ENABLE ROW LEVEL SECURITY;
CREATE POLICY community_connection_read ON public.community_connections FOR SELECT TO authenticated USING(public.member_account_active() AND auth.uid() IN(sender_id,recipient_id));
CREATE TABLE public.community_topics (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, title text NOT NULL CHECK(length(trim(title)) BETWEEN 3 AND 180), body text NOT NULL CHECK(length(trim(body)) BETWEEN 1 AND 6000), category text NOT NULL CHECK(category IN('carreira','curriculos','colaboracao','aprendizado')), hidden boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.community_topics TO authenticated;
GRANT ALL ON public.community_topics TO service_role;
ALTER TABLE public.community_topics ENABLE ROW LEVEL SECURITY;
CREATE POLICY community_topic_read ON public.community_topics FOR SELECT TO authenticated USING(public.member_account_active() AND (author_id=auth.uid() OR NOT hidden));
CREATE TABLE public.community_comments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), topic_id uuid NOT NULL REFERENCES public.community_topics(id) ON DELETE CASCADE, author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, body text NOT NULL CHECK(length(trim(body)) BETWEEN 1 AND 3000), hidden boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.community_comments TO authenticated;
GRANT ALL ON public.community_comments TO service_role;
ALTER TABLE public.community_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY community_comment_read ON public.community_comments FOR SELECT TO authenticated USING(public.member_account_active() AND (author_id=auth.uid() OR (NOT hidden AND EXISTS(SELECT 1 FROM public.community_topics t WHERE t.id=topic_id AND NOT t.hidden))));
CREATE TABLE public.community_reports (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, kind text NOT NULL CHECK(kind IN('profile','topic','comment')), target_id uuid NOT NULL, reason text NOT NULL CHECK(length(trim(reason)) BETWEEN 5 AND 1000), state text NOT NULL DEFAULT 'open' CHECK(state IN('open','resolved')), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(reporter_id,kind,target_id));
GRANT SELECT ON public.community_reports TO authenticated;
GRANT ALL ON public.community_reports TO service_role;
ALTER TABLE public.community_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY community_report_admin_read ON public.community_reports FOR SELECT TO authenticated USING(public.admin_can('community','view'));
CREATE FUNCTION public.save_my_community_profile(payload jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.member_account_active() THEN RAISE EXCEPTION 'Conta indisponível'; END IF;
IF coalesce(length(trim(payload->>'display_name')),0) NOT BETWEEN 2 AND 100 OR coalesce(length(payload->>'headline'),0)>160 OR coalesce(length(payload->>'bio'),0)>1600 OR coalesce(length(payload->>'skills'),0)>600 OR coalesce(length(payload->>'interests'),0)>600 THEN RAISE EXCEPTION 'Revise seu perfil'; END IF;
INSERT INTO public.community_profiles(user_id,display_name,headline,bio,skills,interests,published) VALUES(auth.uid(),trim(payload->>'display_name'),coalesce(trim(payload->>'headline'),''),coalesce(trim(payload->>'bio'),''),coalesce(trim(payload->>'skills'),''),coalesce(trim(payload->>'interests'),''),coalesce((payload->>'published')::boolean,false)) ON CONFLICT(user_id) DO UPDATE SET display_name=excluded.display_name,headline=excluded.headline,bio=excluded.bio,skills=excluded.skills,interests=excluded.interests,published=excluded.published,updated_at=now(); END $$;
CREATE FUNCTION public.community_connect(target uuid, operation text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE c public.community_connections; BEGIN
IF NOT public.member_account_active() OR target=auth.uid() OR NOT EXISTS(SELECT 1 FROM public.community_profiles cp JOIN public.profiles p ON p.id=cp.user_id WHERE cp.user_id=auth.uid() AND cp.published AND NOT cp.moderated AND NOT p.suspended) THEN RAISE EXCEPTION 'Publique seu perfil para conectar'; END IF;
IF operation='request' THEN
IF NOT EXISTS(SELECT 1 FROM public.community_profiles cp JOIN public.profiles p ON p.id=cp.user_id WHERE cp.user_id=target AND cp.published AND NOT cp.moderated AND NOT p.suspended) THEN RAISE EXCEPTION 'Perfil indisponível'; END IF;
INSERT INTO public.community_connections(sender_id,recipient_id) VALUES(auth.uid(),target) ON CONFLICT DO NOTHING;
ELSE
SELECT * INTO c FROM public.community_connections WHERE least(sender_id,recipient_id)=least(auth.uid(),target) AND greatest(sender_id,recipient_id)=greatest(auth.uid(),target) FOR UPDATE;
IF c.id IS NULL THEN RAISE EXCEPTION 'Conexão não encontrada'; END IF;
IF operation='accept' AND c.recipient_id=auth.uid() AND c.state='pending' THEN UPDATE public.community_connections SET state='accepted' WHERE id=c.id;
ELSIF operation='remove' THEN DELETE FROM public.community_connections WHERE id=c.id;
ELSE RAISE EXCEPTION 'Operação inválida'; END IF; END IF; END $$;
CREATE FUNCTION public.community_publish(payload jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE rid uuid; BEGIN
IF NOT public.member_account_active() OR NOT EXISTS(SELECT 1 FROM public.community_profiles WHERE user_id=auth.uid() AND published AND NOT moderated) THEN RAISE EXCEPTION 'Publique seu perfil para participar'; END IF;
IF payload->>'kind'='topic' THEN
INSERT INTO public.community_topics(author_id,title,body,category) VALUES(auth.uid(),trim(payload->>'title'),trim(payload->>'body'),payload->>'category') RETURNING id INTO rid;
ELSIF payload->>'kind'='comment' THEN
PERFORM 1 FROM public.community_topics WHERE id=(payload->>'topic_id')::uuid AND NOT hidden FOR SHARE;
IF NOT FOUND THEN RAISE EXCEPTION 'Debate indisponível'; END IF;
INSERT INTO public.community_comments(author_id,topic_id,body) VALUES(auth.uid(),(payload->>'topic_id')::uuid,trim(payload->>'body')) RETURNING id INTO rid;
ELSE RAISE EXCEPTION 'Publicação inválida'; END IF; RETURN rid; END $$;
CREATE FUNCTION public.community_remove(kind text, target uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.member_account_active() THEN RAISE EXCEPTION 'Conta indisponível'; END IF;
IF kind='topic' THEN DELETE FROM public.community_topics WHERE id=target AND author_id=auth.uid();
ELSIF kind='comment' THEN DELETE FROM public.community_comments WHERE id=target AND author_id=auth.uid();
ELSE RAISE EXCEPTION 'Operação inválida'; END IF;
IF NOT FOUND THEN RAISE EXCEPTION 'Conteúdo não encontrado'; END IF; END $$;
CREATE FUNCTION public.community_report(kind text, target uuid, explanation text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.member_account_active() THEN RAISE EXCEPTION 'Conta indisponível'; END IF;
IF NOT ((kind='profile' AND EXISTS(SELECT 1 FROM public.community_profiles WHERE user_id=target AND published AND NOT moderated)) OR (kind='topic' AND EXISTS(SELECT 1 FROM public.community_topics WHERE id=target AND NOT hidden)) OR (kind='comment' AND EXISTS(SELECT 1 FROM public.community_comments WHERE id=target AND NOT hidden))) THEN RAISE EXCEPTION 'Conteúdo indisponível'; END IF;
INSERT INTO public.community_reports(reporter_id,kind,target_id,reason) VALUES(auth.uid(),kind,target,trim(explanation)) ON CONFLICT(reporter_id,kind,target_id) DO UPDATE SET reason=excluded.reason,state='open'; END $$;
CREATE FUNCTION public.community_moderate(report_id uuid, hide_content boolean, explanation text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE r public.community_reports; BEGIN
IF NOT public.admin_can('community','edit') OR coalesce(length(trim(explanation)),0) NOT BETWEEN 5 AND 2000 THEN RAISE EXCEPTION 'Permissão ou justificativa inválida'; END IF;
SELECT * INTO r FROM public.community_reports WHERE id=report_id FOR UPDATE;
IF r.id IS NULL OR r.state<>'open' THEN RAISE EXCEPTION 'Denúncia indisponível'; END IF;
IF hide_content THEN
IF r.kind='profile' THEN UPDATE public.community_profiles SET moderated=true WHERE user_id=r.target_id;
ELSIF r.kind='topic' THEN UPDATE public.community_topics SET hidden=true WHERE id=r.target_id;
ELSE UPDATE public.community_comments SET hidden=true WHERE id=r.target_id; END IF; END IF;
UPDATE public.community_reports SET state='resolved' WHERE id=r.id;
INSERT INTO public.admin_audit(actor_id,action,reason,details) VALUES(auth.uid(),'community_moderate',trim(explanation),jsonb_build_object('module','community','reportId',r.id,'kind',r.kind,'targetId',r.target_id,'hidden',hide_content)); END $$;
CREATE FUNCTION public.community_snapshot(search_text text DEFAULT '', category_filter text DEFAULT 'all', page_number integer DEFAULT 0) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$ DECLARE people jsonb; topics jsonb; links jsonb; BEGIN
IF NOT public.member_account_active() THEN RAISE EXCEPTION 'Conta indisponível'; END IF;
IF page_number NOT BETWEEN 0 AND 100000 OR length(search_text)>120 OR category_filter NOT IN('all','carreira','curriculos','colaboracao','aprendizado') THEN RAISE EXCEPTION 'Filtro inválido'; END IF;
SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO people FROM(SELECT cp.user_id,cp.display_name,cp.headline,cp.bio,cp.skills,cp.interests FROM public.community_profiles cp JOIN public.profiles p ON p.id=cp.user_id WHERE cp.published AND NOT cp.moderated AND NOT p.suspended AND (search_text='' OR concat_ws(' ',cp.display_name,cp.headline,cp.skills,cp.interests) ILIKE '%'||search_text||'%') ORDER BY cp.updated_at DESC,cp.user_id LIMIT 20 OFFSET page_number*20)x;
SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO topics FROM(SELECT t.*,coalesce(cp.display_name,'Membro') AS author_name,(SELECT count(*) FROM public.community_comments c WHERE c.topic_id=t.id AND NOT c.hidden) AS replies FROM public.community_topics t LEFT JOIN public.community_profiles cp ON cp.user_id=t.author_id AND cp.published AND NOT cp.moderated WHERE NOT t.hidden AND (category_filter='all' OR t.category=category_filter) AND (search_text='' OR concat_ws(' ',t.title,t.body) ILIKE '%'||search_text||'%') ORDER BY t.created_at DESC,t.id LIMIT 20 OFFSET page_number*20)x;
SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO links FROM(SELECT c.*,CASE WHEN c.sender_id=auth.uid() THEN c.recipient_id ELSE c.sender_id END AS other_id,coalesce(cp.display_name,'Perfil indisponível') AS other_name,coalesce(cp.headline,'') AS headline FROM public.community_connections c LEFT JOIN public.community_profiles cp ON cp.user_id=CASE WHEN c.sender_id=auth.uid() THEN c.recipient_id ELSE c.sender_id END AND cp.published AND NOT cp.moderated AND EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=cp.user_id AND NOT p.suspended) WHERE auth.uid() IN(c.sender_id,c.recipient_id) ORDER BY c.created_at DESC)x;
RETURN jsonb_build_object('userId',auth.uid(),'own',(SELECT to_jsonb(cp) FROM public.community_profiles cp WHERE cp.user_id=auth.uid()),'people',people,'topics',topics,'connections',links,'peopleTotal',(SELECT count(*) FROM public.community_profiles cp JOIN public.profiles p ON p.id=cp.user_id WHERE cp.published AND NOT cp.moderated AND NOT p.suspended AND (search_text='' OR concat_ws(' ',cp.display_name,cp.headline,cp.skills,cp.interests) ILIKE '%'||search_text||'%')),'topicsTotal',(SELECT count(*) FROM public.community_topics t WHERE NOT t.hidden AND (category_filter='all' OR t.category=category_filter) AND (search_text='' OR concat_ws(' ',t.title,t.body) ILIKE '%'||search_text||'%'))); END $$;
CREATE FUNCTION public.community_discussion(topic uuid, page_number integer DEFAULT 0) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.member_account_active() OR page_number NOT BETWEEN 0 AND 100000 OR NOT EXISTS(SELECT 1 FROM public.community_topics WHERE id=topic AND NOT hidden) THEN RAISE EXCEPTION 'Debate indisponível'; END IF;
RETURN jsonb_build_object('rows',(SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) FROM(SELECT c.id,c.author_id,c.body,c.created_at,coalesce(cp.display_name,'Membro') AS author_name FROM public.community_comments c LEFT JOIN public.community_profiles cp ON cp.user_id=c.author_id AND cp.published AND NOT cp.moderated WHERE c.topic_id=topic AND NOT c.hidden ORDER BY c.created_at,c.id LIMIT 30 OFFSET page_number*30)x),'total',(SELECT count(*) FROM public.community_comments WHERE topic_id=topic AND NOT hidden)); END $$;
REVOKE ALL ON FUNCTION public.save_my_community_profile(jsonb),public.community_connect(uuid,text),public.community_publish(jsonb),public.community_remove(text,uuid),public.community_report(text,uuid,text),public.community_moderate(uuid,boolean,text),public.community_snapshot(text,text,integer),public.community_discussion(uuid,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_my_community_profile(jsonb),public.community_connect(uuid,text),public.community_publish(jsonb),public.community_remove(text,uuid),public.community_report(text,uuid,text),public.community_moderate(uuid,boolean,text),public.community_snapshot(text,text,integer),public.community_discussion(uuid,integer) TO authenticated;
CREATE INDEX community_topics_created ON public.community_topics(created_at DESC);
CREATE INDEX community_comments_topic ON public.community_comments(topic_id,created_at);
CREATE INDEX community_reports_open ON public.community_reports(state,created_at);