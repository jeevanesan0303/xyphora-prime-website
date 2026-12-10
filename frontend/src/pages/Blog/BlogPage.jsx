import './Blog.css';
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { usePublic } from "../../data/content";
import Reveal from "../../components/Reveal";
import {PageMeta} from "../../components/SiteUI";
export default function BlogPage() {
  const id = decodeURIComponent(useLocation().pathname.split("/")[2] || ""),
    { data, loading } = usePublic(),
    posts = data.blog || [],
    post = posts.find((p) => p.id === id || p.slug === id);
  if(id&&!post&&!loading)return <section className="wrap section"><h1>Story not found.</h1><Link className="text-link" to="/blog">Back to journal</Link></section>;
  return (
    <>
      {post&&<PageMeta title={post.seo_title||post.title} description={post.seo_description||(post.content||"Journal article").slice(0,155)} image={post.seo_image_url||post.image_url}/>}
      <section className="page-hero wrap">
        <span className="eyebrow">THE XYPHORA JOURNAL</span>
        <h1>
          {post ? (
            post.title
          ) : (
            <>
              Fresh thinking.
              <br />
              <em>Useful perspectives.</em>
            </>
          )}
        </h1>
        <p>
          {post
            ? post.category
            : "Ideas, practical guides and updates from our team."}
        </p>
      </section>
      <section className="section wrap">
        {post ? (
          <article className="blog-article">
            {post.image_url && <img src={post.image_url} alt="" />}
            <p>{post.content}</p>
            <Link className="text-link" to="/blog">
              ← Back to journal
            </Link>
          </article>
        ) : (
          <>
            <div className="work-grid">
              {posts.map((p, i) => (
                <Reveal delay={i * 0.04} key={p.id}>
                  <article className="work-card">
                    {p.image_url && (
                      <div className="work-image">
                        <img src={p.image_url} alt="" loading="lazy" />
                      </div>
                    )}
                    <div className="work-copy">
                      <span className="eyebrow">
                        {p.category || "INSIGHTS"}
                      </span>
                      <h3>{p.title}</h3>
                      <p>{(p.content || "").slice(0, 140)}…</p>
                      <Link
                        className="text-link"
                        to={"/blog/" + encodeURIComponent(p.slug || p.id)}
                      >
                        Read the story <ArrowUpRight size={17} />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
            {!posts.length && (
              <div className="empty-message">
                {loading ? "Loading stories…" : "Stories coming soon."}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
