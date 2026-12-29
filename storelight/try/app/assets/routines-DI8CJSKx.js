import{Kr as e,Nt as t,Pn as n,Qn as r,Tn as i,d as a,g as o,ht as s,rr as c,s as l,sn as u,tt as d,u as f,zt as p}from"./checks-BR8wTL-G.js";var m=`api.cloudflare.com`,h=/^[a-z\d_-]{1,64}$/i;function g(e){let t=/^(libsql|https?|wss?|d1):\/\/(.+)$/i.exec(e?.trim()??``);if(!t)return null;let n=t[1].toLowerCase(),r;if(n===`d1`){let[e=``,n]=t[2].split(`?`),[r=``,i=``]=e.split(`/`);if(!h.test(r)||!h.test(i))return null;let a=new URLSearchParams(n??``).get(`api`),o=a?g(a):null;return{host:m,port:443,encrypted:!0,path:``,...o?{host:o.host,port:o.port,encrypted:o.encrypted,path:o.path}:{},kind:`d1`,account:r,database:i}}try{r=new URL(`https://${t[2]}`)}catch{return null}let i=n!==`http`&&n!==`ws`&&r.searchParams.get(`tls`)!==`0`,a=/^[^/?#]*:(\d+)(?:[/?#]|$)/.exec(t[2])?.[1];return{kind:`libsql`,host:r.hostname.replace(/^\[|\]$/g,``),port:a?Number(a):i?443:80,encrypted:i,path:r.pathname.replace(/\/+$/,``),account:``,database:``}}function _(t){let n=g(t);if(!n)throw Error(/^d1:/i.test(t)?e(`Enter the account ID and the database ID of Cloudflare D1.`):e(`This is not the address of a libSQL server. It looks like libsql://shop-me.turso.io.`));let r=n.host.includes(`:`)?`[${n.host}]`:n.host,i=`${n.encrypted?`https`:`http`}://${r}${n.port===(n.encrypted?443:80)?``:`:${n.port}`}${n.path}`;return n.kind===`d1`?`d1://${n.account}/${n.database}${n.host===`api.cloudflare.com`?``:`?${new URLSearchParams({api:i})}`}`:n.encrypted?i.replace(/^https/,`libsql`):i}function v(e){return new URLSearchParams(e.split(`?`)[1]?.split(`#`)[0]??``).get(`authToken`)||void 0}var y=t=>t.kind===`d1`?e(`Cloudflare D1`):/\.turso\.io$/i.test(t.host)?`Turso`:`libSQL`,b=e=>e.kind===`d1`?`D1 ${e.database.slice(0,8)}`:e.host.replace(/\.turso\.io$/i,``).replace(/\.aws-[a-z\d-]+$/i,``);function x(e,t,n){let r=t.trim().replace(/[.*+?^${}()|[\]\\]/g,`\\$&`);if(!r)return[];let i=new RegExp(n?`(?<![\\p{L}\\p{N}_])${r}(?![\\p{L}\\p{N}_])`:r,`iu`);return e.split(`
`).flatMap((e,t)=>{let n=e.search(i);if(n<0)return[];let r=e.length>200?Math.max(0,n-60):0;return[{line:t+1,text:`${r>0?`…`:``}${e.slice(r,r+200).trim()}`}]})}var S=(e,t,n)=>`${n.catalog?`${a(n.catalog,e)}.`:``}${f(t,n.name,e)}`,C=e=>e===`table`||e===`view`||e===`materialized view`;function w(e,r,o){if(e===`mongodb`)return`${u(o.name)}.drop()`;if(e===`elastic`)return n(o);if(e===`dynamo`)return d(o.name);if(e===`cosmos`)return s(o.name);if(e===`neo4j`)return i(r,o.name);if(e===`couch`)return`DELETE ${p(o.name)}`;if(e===`qdrant`)return`DELETE ${t(o.name)}`;if(e===`influx`)return`DROP MEASUREMENT ${a(o.name,e)}`;let c=o.kind===`trigger`&&e===`postgres`?a(o.name,e):S(e,r,o),l=o.kind===`function`||o.kind===`procedure`;if(e===`clickhouse`)return`DROP ${o.kind===`table`?`TABLE`:`VIEW`} ${c}`;if(e===`bigquery`&&o.rows)return`DROP TABLE FUNCTION ${c}`;if(e===`duckdb`&&l)return`DROP MACRO ${o.rows?`TABLE `:``}${c}`;if(e===`duckdb`&&o.kind===`trigger`)return`DROP TRIGGER ${a(o.name,e)} ON ${f(r,o.table??``,e)}`;let m=e===`cassandra`&&l||(e===`snowflake`||e===`trino`||e===`redshift`)&&l?`(${o.signature??``})`:e===`postgres`?o.kind===`trigger`?` ON ${f(r,o.table??``,e)}`:l?`(${o.signature??``})`:``:``;return`DROP ${o.kind.toUpperCase()} ${c}${m}`}function T(e){let t=l(e);return`DELIMITER ${t}
${e.trim()}${t}
DELIMITER ;
`}var E=e=>`${e.trim().replace(/\n\/$/,``)}
/
`;function D(e,t,n,r){if(e===`oracle`&&!n.kind.includes(`view`))return E(r);let i=r.trim().replace(/;$/,``);if(e===`mysql`)return n.kind===`view`?`${i.replace(/^CREATE\b/i,`CREATE OR REPLACE`)};
`:`-- MySQL cannot replace a ${n.kind} in one step. If the new version has a mistake,
-- the old one is already gone, so correct it here and run everything again.
USE ${a(t,e)};
${w(e,t,n).replace(/^(DROP \w+)/,`$1 IF EXISTS`)};

${T(i)}`;if(e===`clickhouse`)return n.kind===`view`?`${i.replace(/^CREATE\b/i,`CREATE OR REPLACE`)};
`:`-- ClickHouse cannot undo the first of these when the second fails.
-- Rows that arrive in between are missed, and a view that keeps its own rows loses them.
${w(e,t,n)};

${i};
`;if(e===`mssql`)return`${O(t,n,i)};
`;if(c(e)||e===`duckdb`&&n.kind===`view`||e===`db2`||e===`hana`||e===`redshift`&&n.kind===`view`)return`${i.replace(/^CREATE\b(?!\s+OR\b)/i,`CREATE OR REPLACE`)};
`;if((e===`postgres`||e===`redshift`||e===`duckdb`||e===`oracle`)&&/^CREATE OR REPLACE\b/i.test(i))return`${i};
`;let o=n.kind===`materialized view`?`-- Its indexes and rights go with it, so add them again below.
`:``;return e===`oracle`?`-- Oracle cannot undo the first of these when the second fails.
${o}${w(e,t,n)};

${i};
`:`${o}BEGIN;

${w(e,t,n)};

${i};

COMMIT;
`}function O(e,t,n){let r=o(n,`mssql`).filter(e=>e.kind!==`comment`),i=r[1]?.text.toUpperCase()===`OR`?3:1,a=r[i],s=r[++i];if(!a||!s)return n;for(;r[i+1]?.text===`.`;)s=r[i+=2];return`${n.slice(0,r[0].start)}CREATE OR ALTER ${n.slice(a.start,r[r.indexOf(a)+1].start)}${f(e,t.name,`mssql`)}${n.slice(s.end)}`}function k(e,t,n,i=``){let a=n=>f(t,n,e);return n===`view`?`CREATE VIEW ${a(r(e)?`NEW_VIEW`:`new_view`)} AS
SELECT *
FROM some_table
WHERE some_column > 0;
`:e===`mysql`?n===`trigger`?T(`CREATE TRIGGER ${a(`new_trigger`)} BEFORE INSERT ON some_table FOR EACH ROW
BEGIN
  SET NEW.some_column = TRIM(NEW.some_column);
END`):n===`event`?`-- Events only run while SHOW VARIABLES LIKE 'event_scheduler' says ON.
${T(`CREATE EVENT ${a(`new_event`)} ON SCHEDULE EVERY 1 DAY
DO BEGIN
  DELETE FROM some_table WHERE some_column < NOW() - INTERVAL 90 DAY;
END`)}`:T(n===`function`?`CREATE FUNCTION ${a(`new_function`)}(amount DECIMAL(10,2)) RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
  RETURN amount * 2;
END`:`CREATE PROCEDURE ${a(`new_procedure`)}(IN some_id BIGINT)
BEGIN
  SELECT * FROM some_table WHERE id = some_id;
END`):e===`sqlite`?`CREATE TRIGGER ${a(`new_trigger`)} AFTER INSERT ON some_table
BEGIN
  UPDATE some_table SET some_column = trim(NEW.some_column) WHERE rowid = NEW.rowid;
END;
`:e===`duckdb`?n===`trigger`?`CREATE TRIGGER new_trigger AFTER INSERT ON ${a(`some_table`)} FOR EACH STATEMENT
INSERT INTO ${a(`some_log`)} (happened_at) VALUES (now());
`:`-- A macro gives a value, or rows when it says AS TABLE.
CREATE MACRO ${a(`new_macro`)}(amount) AS amount * 2;

CREATE MACRO ${a(`new_table_macro`)}(lowest) AS TABLE
SELECT *
FROM some_table
WHERE some_column >= lowest;
`:e===`oracle`?n===`trigger`?E(`CREATE OR REPLACE TRIGGER ${a(`NEW_TRIGGER`)} BEFORE INSERT ON some_table FOR EACH ROW
BEGIN
  :new.some_column := TRIM(:new.some_column);
END;`):n===`function`?E(`CREATE OR REPLACE FUNCTION ${a(`NEW_FUNCTION`)}(amount IN NUMBER) RETURN NUMBER IS
BEGIN
  RETURN amount * 2;
END;`):n===`package`?`${E(`CREATE OR REPLACE PACKAGE ${a(`NEW_PACKAGE`)} IS
  FUNCTION twice(amount IN NUMBER) RETURN NUMBER;
END;`)}
${E(`CREATE OR REPLACE PACKAGE BODY ${a(`NEW_PACKAGE`)} IS
  FUNCTION twice(amount IN NUMBER) RETURN NUMBER IS
  BEGIN
    RETURN amount * 2;
  END;
END;`)}`:E(`CREATE OR REPLACE PROCEDURE ${a(`NEW_PROCEDURE`)}(some_id IN NUMBER) IS
BEGIN
  UPDATE some_table SET some_column = 0 WHERE id = some_id;
END;`):e===`mssql`?n===`trigger`?`CREATE TRIGGER ${a(`new_trigger`)} ON ${a(`some_table`)} AFTER INSERT AS
BEGIN
  SET NOCOUNT ON;
  UPDATE t SET some_column = TRIM(t.some_column)
  FROM ${a(`some_table`)} AS t JOIN inserted AS i ON i.id = t.id;
END
`:n===`function`?`CREATE FUNCTION ${a(`new_function`)}(@amount decimal(10,2)) RETURNS decimal(10,2) AS
BEGIN
  RETURN @amount * 2;
END
`:`CREATE PROCEDURE ${a(`new_procedure`)} @some_id bigint AS
BEGIN
  SET NOCOUNT ON;
  SELECT * FROM some_table WHERE id = @some_id;
END
`:e===`trino`?`CREATE FUNCTION ${S(e,t,{name:`new_function`,kind:n,...i?{catalog:i}:{}})}(amount decimal(12,2))
RETURNS decimal(22,2)
RETURN amount * 2;
`:e===`snowflake`?n===`function`?`CREATE FUNCTION ${a(`NEW_FUNCTION`)}(amount NUMBER(12,2))
RETURNS NUMBER(12,2)
AS $$
  amount * 2
$$;
`:`CREATE PROCEDURE ${a(`NEW_PROCEDURE`)}(some_id NUMBER)
RETURNS VARCHAR
LANGUAGE SQL
AS $$
BEGIN
  UPDATE some_table SET some_column = 0 WHERE id = :some_id;
  RETURN 'Done';
END
$$;
`:e===`db2`?n===`trigger`?`CREATE OR REPLACE TRIGGER ${a(`NEW_TRIGGER`)} AFTER INSERT ON ${a(`SOME_TABLE`)}
REFERENCING NEW AS ADDED FOR EACH ROW
BEGIN
  INSERT INTO ${a(`SOME_LOG`)} (ID, HAPPENED_AT) VALUES (ADDED.ID, CURRENT TIMESTAMP);
END;
`:n===`function`?`CREATE OR REPLACE FUNCTION ${a(`NEW_FUNCTION`)} (AMOUNT DECIMAL(12,2))
RETURNS DECIMAL(22,2)
LANGUAGE SQL
RETURN AMOUNT * 2;
`:`CREATE OR REPLACE PROCEDURE ${a(`NEW_PROCEDURE`)} (IN SOME_ID INTEGER)
LANGUAGE SQL
BEGIN
  UPDATE SOME_TABLE SET SOME_COLUMN = 0 WHERE ID = SOME_ID;
END;
`:e===`hana`?n===`trigger`?`CREATE TRIGGER ${a(`NEW_TRIGGER`)} AFTER INSERT ON ${a(`SOME_TABLE`)}
REFERENCING NEW ROW ADDED FOR EACH ROW
BEGIN
  INSERT INTO ${a(`SOME_LOG`)} (ID, HAPPENED_AT) VALUES (:ADDED.ID, CURRENT_TIMESTAMP);
END;
`:n===`function`?`CREATE FUNCTION ${a(`NEW_FUNCTION`)} (AMOUNT DECIMAL(12,2)) RETURNS RESULT DECIMAL(22,2)
LANGUAGE SQLSCRIPT AS
BEGIN
  RESULT = :AMOUNT * 2;
END;
`:`CREATE PROCEDURE ${a(`NEW_PROCEDURE`)} (IN SOME_ID INTEGER)
LANGUAGE SQLSCRIPT AS
BEGIN
  UPDATE SOME_TABLE SET SOME_COLUMN = 0 WHERE ID = :SOME_ID;
END;
`:e===`databricks`?`CREATE FUNCTION ${a(`new_function`)}(amount DECIMAL(12,2))
RETURNS DECIMAL(22,2)
RETURN amount * 2;
`:e===`redshift`&&n===`function`?`CREATE FUNCTION ${a(`new_function`)}(numeric(12,2)) RETURNS numeric(22,2) IMMUTABLE AS $$
  SELECT $1 * 2
$$ LANGUAGE sql;
`:n===`trigger`?`CREATE FUNCTION ${a(`new_trigger_function`)}() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.some_column := trim(NEW.some_column);
  RETURN NEW;
END
$$;

CREATE TRIGGER new_trigger BEFORE INSERT ON ${a(`some_table`)}
FOR EACH ROW EXECUTE FUNCTION ${a(`new_trigger_function`)}();
`:n===`function`?`CREATE FUNCTION ${a(`new_function`)}(amount numeric) RETURNS numeric LANGUAGE plpgsql AS $$
BEGIN
  RETURN amount * 2;
END
$$;
`:`CREATE PROCEDURE ${a(`new_procedure`)}(some_id bigint) LANGUAGE plpgsql AS $$
BEGIN
  UPDATE some_table SET some_column = 0 WHERE id = some_id;
END
$$;
`}var A=/^(?:small|big)?int(?:eger)?\b|^(?:text|numeric|real|boolean|date|uuid|jsonb?|bytea|interval|"?char(?:acter)?\b|double precision|time(?:stamp)?\b|any\w*|record|name|oid|money|inet|cidr|xml|regclass|number|varchar|string|variant|object|array|map|float|double|decimal|(?:var)?binary|timestamp_\w+|geography|geometry|vector)/i;function j(e,t,n){let r=n.signature??``,i=[],s=0;for(let t of o(r,e))t.text===`,`&&t.depth===0&&(i.push(r.slice(s,t.start)),s=t.end);i.push(r.slice(s));let c=[];if(e===`mssql`){let r=i.map(e=>e.trim()).filter(Boolean).map(e=>{let[,t,r,i]=/^(@\S+)\s+(.*?)(\s+OUTPUT)?$/is.exec(e);return i&&c.push(`${t} ${r}`),i?`${t} = ${t} OUTPUT`:n.kind===`procedure`?`${t} = :${t.slice(1)}`:`:${t.slice(1)}`}),o=f(t,n.name,e);if(n.kind===`function`)return n.rows?`SELECT * FROM ${o}(${r.join(`, `)});
`:`SELECT ${o}(${r.join(`, `)}) AS result;
`;let s=c.map(e=>e.split(` `)[0]);return`${c.length?`DECLARE ${c.join(`, `)};
`:``}EXEC ${o}${r.length?` ${r.join(`, `)}`:``};
${c.length?`SELECT ${s.map(t=>`${t} AS ${a(t.slice(1),e)}`).join(`, `)};
`:``}`}if(e===`oracle`){let r=f(t,n.name,e),a=i.map(e=>/^(\S+)\s+((?:IN )?OUT )?(.*)$/s.exec(e.trim())).filter(e=>e!==null).map(([,e,t,n])=>({name:e,out:t?.trim(),type:n}));if(n.kind===`function`)return`SELECT ${r}${a.length?`(${a.map(e=>`:${e.name}`).join(`, `)})`:``} AS RESULT FROM DUAL;
`;let o=a.filter(e=>e.out),s=e=>e===`REF CURSOR`?`SYS_REFCURSOR`:/^N?(?:VARCHAR2|CHAR)$|^RAW$/.test(e)?`${e}(${e.endsWith(`CHAR`)?2e3:4e3})`:e;return E([...o.length?[`DECLARE`,...o.map(e=>`  ${e.name} ${s(e.type)}${e.out===`IN OUT`?` := :${e.name}`:``};`)]:[],`BEGIN`,`  ${r}${a.length?`(${a.map(e=>e.out?e.name:`:${e.name}`).join(`, `)})`:``};`,...o.map(e=>e.type===`REF CURSOR`?`  DBMS_SQL.RETURN_RESULT(${e.name});`:`  DBMS_OUTPUT.PUT_LINE('${e.name}: ' || ${e.name});`),`END;`].join(`
`))}let l=i.map(e=>e.trim()).filter(Boolean).map((t,n)=>{let r=/^(INOUT|IN|OUT|VARIADIC)\s+/i.exec(t),i=t.slice(r?.[0].length??0),a=(e===`postgres`||e===`redshift`||e===`snowflake`||e===`trino`)&&(A.test(i)||!/\s/.test(i))?null:/^("(?:[^"]|"")+"|\S+)\s+(.*)$/s.exec(i),o=(a?.[1]??`arg${n+1}`).replace(/[^\p{L}\p{N}_]/gu,`_`).replace(/^(?=\d)/,`_`),s=r?.[1]?.toUpperCase();return e===`mysql`&&(s===`OUT`||s===`INOUT`)?(c.push(o),`@${o}`):e===`db2`&&s===`OUT`?`?`:e===`hana`&&s?s===`IN`?`:${o}`:s===`OUT`?`?`:`:${o}`:s===`OUT`?`NULL`:`${s===`VARIADIC`?`VARIADIC `:``}:${o}${e===`postgres`?`::${a?.[2]??i}`:``}`}),u=`${S(e,t,n)}(${l.join(`, `)})`;return e===`db2`&&n.kind===`function`?n.rows?`SELECT * FROM TABLE(${u}) AS T;
`:`VALUES ${u};
`:e===`hana`&&n.kind===`function`?n.rows?`SELECT * FROM ${u};
`:`SELECT ${u} AS RESULT FROM DUMMY;
`:e===`databricks`&&n.rows?`SELECT * FROM ${u};
`:e===`snowflake`&&n.rows?`SELECT * FROM TABLE(${u});
`:n.kind===`function`?e===`postgres`?`SELECT * FROM ${u};
`:`SELECT ${u} AS result;
`:`CALL ${u};
${c.length?`SELECT ${c.map(t=>`@${t} AS ${a(t,e)}`).join(`, `)};
`:``}`}function M(e,t){let n=o(e,t).filter(e=>e.kind!==`comment`&&e.kind!==`semicolon`);if(n.some(e=>e.kind===`hint`))return null;let i=e=>n[e]?.kind===`word`?n[e].text.toUpperCase():``;if(i(0)!==`SELECT`)return null;let a=n.map((e,t)=>e.depth===0?i(t):``);if(a.some(e=>[`JOIN`,`UNION`,`INTERSECT`,`EXCEPT`,`GROUP`,`HAVING`,`DISTINCT`,`DISTINCTROW`,`INTO`,`STRAIGHT_JOIN`].includes(e)))return null;let s=a.indexOf(`FROM`);if(t===`oracle`&&a.some(e=>/^(?:MINUS|APPLY|PIVOT|UNPIVOT|MODEL|CONNECT|START|SAMPLE|PARTITION|MATCH_RECOGNIZE|RETURNING)$/.test(e))||t===`mssql`&&(a.filter(e=>e===`SELECT`).length>1||a.some(e=>/^(?:APPLY|PIVOT|UNPIVOT)$/.test(e)))||s<0||n.slice(1,s).some(e=>e.kind===`word`&&e.text.toUpperCase()===`SELECT`))return null;let c=s+1;for(i(c)===`ONLY`&&c++;n[c+1]?.text===`.`;)c+=2;let l=n[c];if(!l||l.kind!==`word`&&l.kind!==`ident`)return null;let u=n.findIndex((e,t)=>t>c&&e.depth===0&&[`WHERE`,`ORDER`,`LIMIT`,`OFFSET`,`FETCH`,`FOR`,`WINDOW`,`LOCK`,`WITH`,`OPTION`].includes(i(t))),d=n.slice(c+1,u<0?void 0:u);if(d.length>2||d.some(e=>e.kind!==`word`&&e.kind!==`ident`)||d.length===2&&d[0].text.toUpperCase()!==`AS`)return null;if(l.kind===`word`)return r(t)?l.text.toUpperCase():l.text;let f=l.text[0]===`[`?`]`:l.text[0];return l.text.slice(1,-1).replaceAll(f+f,f)}export{C as a,_ as c,y as d,v as f,D as i,b as l,x as n,k as o,w as r,M as s,j as t,g as u};