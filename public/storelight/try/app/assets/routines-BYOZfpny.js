import{Nt as e,Pn as t,Tn as n,ai as r,d as i,g as a,ht as o,ni as s,or as c,s as l,sn as u,tr as d,tt as f,u as p,zt as m}from"./checks-DF1iGB49.js";var h=`api.cloudflare.com`,g=/^[a-z\d_-]{1,64}$/i;function _(e){let t=/^(libsql|https?|wss?|d1):\/\/(.+)$/i.exec(e?.trim()??``);if(!t)return null;let n=t[1].toLowerCase(),r;if(n===`d1`){let[e=``,n]=t[2].split(`?`),[r=``,i=``]=e.split(`/`);if(!g.test(r)||!g.test(i))return null;let a=new URLSearchParams(n??``).get(`api`),o=a?_(a):null;return{host:h,port:443,encrypted:!0,path:``,...o?{host:o.host,port:o.port,encrypted:o.encrypted,path:o.path}:{},kind:`d1`,account:r,database:i}}try{r=new URL(`https://${t[2]}`)}catch{return null}let i=n!==`http`&&n!==`ws`&&r.searchParams.get(`tls`)!==`0`,a=/^[^/?#]*:(\d+)(?:[/?#]|$)/.exec(t[2])?.[1];return{kind:`libsql`,host:r.hostname.replace(/^\[|\]$/g,``),port:a?Number(a):i?443:80,encrypted:i,path:r.pathname.replace(/\/+$/,``),account:``,database:``}}function v(e){let t=_(e);if(!t)throw Error(/^d1:/i.test(e)?r(`Enter the account ID and the database ID of Cloudflare D1.`):r(`This is not the address of a libSQL server. It looks like libsql://shop-me.turso.io.`));let n=t.host.includes(`:`)?`[${t.host}]`:t.host,i=`${t.encrypted?`https`:`http`}://${n}${t.port===(t.encrypted?443:80)?``:`:${t.port}`}${t.path}`;return t.kind===`d1`?`d1://${t.account}/${t.database}${t.host===`api.cloudflare.com`?``:`?${new URLSearchParams({api:i})}`}`:t.encrypted?i.replace(/^https/,`libsql`):i}function y(e){return new URLSearchParams(e.split(`?`)[1]?.split(`#`)[0]??``).get(`authToken`)||void 0}var b=e=>e.kind===`d1`?r(`Cloudflare D1`):/\.turso\.io$/i.test(e.host)?`Turso`:`libSQL`,x=e=>e.kind===`d1`?`D1 ${e.database.slice(0,8)}`:e.host.replace(/\.turso\.io$/i,``).replace(/\.aws-[a-z\d-]+$/i,``);function S(e,t,n){let r=t.trim().replace(/[.*+?^${}()|[\]\\]/g,`\\$&`);if(!r)return[];let i=new RegExp(n?`(?<![\\p{L}\\p{N}_])${r}(?![\\p{L}\\p{N}_])`:r,`iu`);return e.split(`
`).flatMap((e,t)=>{let n=e.search(i);if(n<0)return[];let r=e.length>200?Math.max(0,n-60):0;return[{line:t+1,text:`${r>0?`…`:``}${e.slice(r,r+200).trim()}`}]})}var C=(e,t,n)=>`${n.catalog?`${i(n.catalog,e)}.`:``}${p(t,n.name,e)}`,w=e=>e===`table`||e===`view`||e===`materialized view`;function T(r,a,c){if(r===`mongodb`)return`${u(c.name)}.drop()`;if(r===`elastic`)return t(c);if(r===`dynamo`)return f(c.name);if(r===`cosmos`)return o(c.name);if(r===`neo4j`)return n(a,c.name);if(r===`couch`)return`DELETE ${m(c.name)}`;if(r===`kafka`)return`DROP TOPIC ${s(c.name)}`;if(r===`qdrant`)return`DELETE ${e(c.name)}`;if(r===`influx`)return`DROP MEASUREMENT ${i(c.name,r)}`;let l=c.kind===`trigger`&&r===`postgres`?i(c.name,r):C(r,a,c),d=c.kind===`function`||c.kind===`procedure`;if(r===`clickhouse`)return`DROP ${c.kind===`table`?`TABLE`:`VIEW`} ${l}`;if(r===`bigquery`&&c.rows)return`DROP TABLE FUNCTION ${l}`;if(r===`duckdb`&&d)return`DROP MACRO ${c.rows?`TABLE `:``}${l}`;if(r===`duckdb`&&c.kind===`trigger`)return`DROP TRIGGER ${i(c.name,r)} ON ${p(a,c.table??``,r)}`;let h=r===`cassandra`&&d||(r===`snowflake`||r===`trino`||r===`redshift`)&&d?`(${c.signature??``})`:r===`postgres`?c.kind===`trigger`?` ON ${p(a,c.table??``,r)}`:d?`(${c.signature??``})`:``:``;return`DROP ${c.kind.toUpperCase()} ${l}${h}`}function E(e){let t=l(e);return`DELIMITER ${t}
${e.trim()}${t}
DELIMITER ;
`}var D=e=>`${e.trim().replace(/\n\/$/,``)}
/
`;function O(e,t,n,r){if(e===`oracle`&&!n.kind.includes(`view`))return D(r);let a=r.trim().replace(/;$/,``);if(e===`mysql`)return n.kind===`view`?`${a.replace(/^CREATE\b/i,`CREATE OR REPLACE`)};
`:`-- MySQL cannot replace a ${n.kind} in one step. If the new version has a mistake,
-- the old one is already gone, so correct it here and run everything again.
USE ${i(t,e)};
${T(e,t,n).replace(/^(DROP \w+)/,`$1 IF EXISTS`)};

${E(a)}`;if(e===`clickhouse`)return n.kind===`view`?`${a.replace(/^CREATE\b/i,`CREATE OR REPLACE`)};
`:`-- ClickHouse cannot undo the first of these when the second fails.
-- Rows that arrive in between are missed, and a view that keeps its own rows loses them.
${T(e,t,n)};

${a};
`;if(e===`mssql`)return`${k(t,n,a)};
`;if(c(e)||e===`duckdb`&&n.kind===`view`||e===`db2`||e===`hana`||e===`redshift`&&n.kind===`view`)return`${a.replace(/^CREATE\b(?!\s+OR\b)/i,`CREATE OR REPLACE`)};
`;if((e===`postgres`||e===`redshift`||e===`duckdb`||e===`oracle`)&&/^CREATE OR REPLACE\b/i.test(a))return`${a};
`;let o=n.kind===`materialized view`?`-- Its indexes and rights go with it, so add them again below.
`:``;return e===`oracle`?`-- Oracle cannot undo the first of these when the second fails.
${o}${T(e,t,n)};

${a};
`:`${o}BEGIN;

${T(e,t,n)};

${a};

COMMIT;
`}function k(e,t,n){let r=a(n,`mssql`).filter(e=>e.kind!==`comment`),i=r[1]?.text.toUpperCase()===`OR`?3:1,o=r[i],s=r[++i];if(!o||!s)return n;for(;r[i+1]?.text===`.`;)s=r[i+=2];return`${n.slice(0,r[0].start)}CREATE OR ALTER ${n.slice(o.start,r[r.indexOf(o)+1].start)}${p(e,t.name,`mssql`)}${n.slice(s.end)}`}function A(e,t,n,r=``){let i=n=>p(t,n,e);return n===`view`?`CREATE VIEW ${i(d(e)?`NEW_VIEW`:`new_view`)} AS
SELECT *
FROM some_table
WHERE some_column > 0;
`:e===`mysql`?n===`trigger`?E(`CREATE TRIGGER ${i(`new_trigger`)} BEFORE INSERT ON some_table FOR EACH ROW
BEGIN
  SET NEW.some_column = TRIM(NEW.some_column);
END`):n===`event`?`-- Events only run while SHOW VARIABLES LIKE 'event_scheduler' says ON.
${E(`CREATE EVENT ${i(`new_event`)} ON SCHEDULE EVERY 1 DAY
DO BEGIN
  DELETE FROM some_table WHERE some_column < NOW() - INTERVAL 90 DAY;
END`)}`:E(n===`function`?`CREATE FUNCTION ${i(`new_function`)}(amount DECIMAL(10,2)) RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
  RETURN amount * 2;
END`:`CREATE PROCEDURE ${i(`new_procedure`)}(IN some_id BIGINT)
BEGIN
  SELECT * FROM some_table WHERE id = some_id;
END`):e===`sqlite`?`CREATE TRIGGER ${i(`new_trigger`)} AFTER INSERT ON some_table
BEGIN
  UPDATE some_table SET some_column = trim(NEW.some_column) WHERE rowid = NEW.rowid;
END;
`:e===`duckdb`?n===`trigger`?`CREATE TRIGGER new_trigger AFTER INSERT ON ${i(`some_table`)} FOR EACH STATEMENT
INSERT INTO ${i(`some_log`)} (happened_at) VALUES (now());
`:`-- A macro gives a value, or rows when it says AS TABLE.
CREATE MACRO ${i(`new_macro`)}(amount) AS amount * 2;

CREATE MACRO ${i(`new_table_macro`)}(lowest) AS TABLE
SELECT *
FROM some_table
WHERE some_column >= lowest;
`:e===`oracle`?n===`trigger`?D(`CREATE OR REPLACE TRIGGER ${i(`NEW_TRIGGER`)} BEFORE INSERT ON some_table FOR EACH ROW
BEGIN
  :new.some_column := TRIM(:new.some_column);
END;`):n===`function`?D(`CREATE OR REPLACE FUNCTION ${i(`NEW_FUNCTION`)}(amount IN NUMBER) RETURN NUMBER IS
BEGIN
  RETURN amount * 2;
END;`):n===`package`?`${D(`CREATE OR REPLACE PACKAGE ${i(`NEW_PACKAGE`)} IS
  FUNCTION twice(amount IN NUMBER) RETURN NUMBER;
END;`)}
${D(`CREATE OR REPLACE PACKAGE BODY ${i(`NEW_PACKAGE`)} IS
  FUNCTION twice(amount IN NUMBER) RETURN NUMBER IS
  BEGIN
    RETURN amount * 2;
  END;
END;`)}`:D(`CREATE OR REPLACE PROCEDURE ${i(`NEW_PROCEDURE`)}(some_id IN NUMBER) IS
BEGIN
  UPDATE some_table SET some_column = 0 WHERE id = some_id;
END;`):e===`mssql`?n===`trigger`?`CREATE TRIGGER ${i(`new_trigger`)} ON ${i(`some_table`)} AFTER INSERT AS
BEGIN
  SET NOCOUNT ON;
  UPDATE t SET some_column = TRIM(t.some_column)
  FROM ${i(`some_table`)} AS t JOIN inserted AS i ON i.id = t.id;
END
`:n===`function`?`CREATE FUNCTION ${i(`new_function`)}(@amount decimal(10,2)) RETURNS decimal(10,2) AS
BEGIN
  RETURN @amount * 2;
END
`:`CREATE PROCEDURE ${i(`new_procedure`)} @some_id bigint AS
BEGIN
  SET NOCOUNT ON;
  SELECT * FROM some_table WHERE id = @some_id;
END
`:e===`trino`?`CREATE FUNCTION ${C(e,t,{name:`new_function`,kind:n,...r?{catalog:r}:{}})}(amount decimal(12,2))
RETURNS decimal(22,2)
RETURN amount * 2;
`:e===`snowflake`?n===`function`?`CREATE FUNCTION ${i(`NEW_FUNCTION`)}(amount NUMBER(12,2))
RETURNS NUMBER(12,2)
AS $$
  amount * 2
$$;
`:`CREATE PROCEDURE ${i(`NEW_PROCEDURE`)}(some_id NUMBER)
RETURNS VARCHAR
LANGUAGE SQL
AS $$
BEGIN
  UPDATE some_table SET some_column = 0 WHERE id = :some_id;
  RETURN 'Done';
END
$$;
`:e===`db2`?n===`trigger`?`CREATE OR REPLACE TRIGGER ${i(`NEW_TRIGGER`)} AFTER INSERT ON ${i(`SOME_TABLE`)}
REFERENCING NEW AS ADDED FOR EACH ROW
BEGIN
  INSERT INTO ${i(`SOME_LOG`)} (ID, HAPPENED_AT) VALUES (ADDED.ID, CURRENT TIMESTAMP);
END;
`:n===`function`?`CREATE OR REPLACE FUNCTION ${i(`NEW_FUNCTION`)} (AMOUNT DECIMAL(12,2))
RETURNS DECIMAL(22,2)
LANGUAGE SQL
RETURN AMOUNT * 2;
`:`CREATE OR REPLACE PROCEDURE ${i(`NEW_PROCEDURE`)} (IN SOME_ID INTEGER)
LANGUAGE SQL
BEGIN
  UPDATE SOME_TABLE SET SOME_COLUMN = 0 WHERE ID = SOME_ID;
END;
`:e===`hana`?n===`trigger`?`CREATE TRIGGER ${i(`NEW_TRIGGER`)} AFTER INSERT ON ${i(`SOME_TABLE`)}
REFERENCING NEW ROW ADDED FOR EACH ROW
BEGIN
  INSERT INTO ${i(`SOME_LOG`)} (ID, HAPPENED_AT) VALUES (:ADDED.ID, CURRENT_TIMESTAMP);
END;
`:n===`function`?`CREATE FUNCTION ${i(`NEW_FUNCTION`)} (AMOUNT DECIMAL(12,2)) RETURNS RESULT DECIMAL(22,2)
LANGUAGE SQLSCRIPT AS
BEGIN
  RESULT = :AMOUNT * 2;
END;
`:`CREATE PROCEDURE ${i(`NEW_PROCEDURE`)} (IN SOME_ID INTEGER)
LANGUAGE SQLSCRIPT AS
BEGIN
  UPDATE SOME_TABLE SET SOME_COLUMN = 0 WHERE ID = :SOME_ID;
END;
`:e===`databricks`?`CREATE FUNCTION ${i(`new_function`)}(amount DECIMAL(12,2))
RETURNS DECIMAL(22,2)
RETURN amount * 2;
`:e===`redshift`&&n===`function`?`CREATE FUNCTION ${i(`new_function`)}(numeric(12,2)) RETURNS numeric(22,2) IMMUTABLE AS $$
  SELECT $1 * 2
$$ LANGUAGE sql;
`:n===`trigger`?`CREATE FUNCTION ${i(`new_trigger_function`)}() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.some_column := trim(NEW.some_column);
  RETURN NEW;
END
$$;

CREATE TRIGGER new_trigger BEFORE INSERT ON ${i(`some_table`)}
FOR EACH ROW EXECUTE FUNCTION ${i(`new_trigger_function`)}();
`:n===`function`?`CREATE FUNCTION ${i(`new_function`)}(amount numeric) RETURNS numeric LANGUAGE plpgsql AS $$
BEGIN
  RETURN amount * 2;
END
$$;
`:`CREATE PROCEDURE ${i(`new_procedure`)}(some_id bigint) LANGUAGE plpgsql AS $$
BEGIN
  UPDATE some_table SET some_column = 0 WHERE id = some_id;
END
$$;
`}var j=/^(?:small|big)?int(?:eger)?\b|^(?:text|numeric|real|boolean|date|uuid|jsonb?|bytea|interval|"?char(?:acter)?\b|double precision|time(?:stamp)?\b|any\w*|record|name|oid|money|inet|cidr|xml|regclass|number|varchar|string|variant|object|array|map|float|double|decimal|(?:var)?binary|timestamp_\w+|geography|geometry|vector)/i;function M(e,t,n){let r=n.signature??``,o=[],s=0;for(let t of a(r,e))t.text===`,`&&t.depth===0&&(o.push(r.slice(s,t.start)),s=t.end);o.push(r.slice(s));let c=[];if(e===`mssql`){let r=o.map(e=>e.trim()).filter(Boolean).map(e=>{let[,t,r,i]=/^(@\S+)\s+(.*?)(\s+OUTPUT)?$/is.exec(e);return i&&c.push(`${t} ${r}`),i?`${t} = ${t} OUTPUT`:n.kind===`procedure`?`${t} = :${t.slice(1)}`:`:${t.slice(1)}`}),a=p(t,n.name,e);if(n.kind===`function`)return n.rows?`SELECT * FROM ${a}(${r.join(`, `)});
`:`SELECT ${a}(${r.join(`, `)}) AS result;
`;let s=c.map(e=>e.split(` `)[0]);return`${c.length?`DECLARE ${c.join(`, `)};
`:``}EXEC ${a}${r.length?` ${r.join(`, `)}`:``};
${c.length?`SELECT ${s.map(t=>`${t} AS ${i(t.slice(1),e)}`).join(`, `)};
`:``}`}if(e===`oracle`){let r=p(t,n.name,e),i=o.map(e=>/^(\S+)\s+((?:IN )?OUT )?(.*)$/s.exec(e.trim())).filter(e=>e!==null).map(([,e,t,n])=>({name:e,out:t?.trim(),type:n}));if(n.kind===`function`)return`SELECT ${r}${i.length?`(${i.map(e=>`:${e.name}`).join(`, `)})`:``} AS RESULT FROM DUAL;
`;let a=i.filter(e=>e.out),s=e=>e===`REF CURSOR`?`SYS_REFCURSOR`:/^N?(?:VARCHAR2|CHAR)$|^RAW$/.test(e)?`${e}(${e.endsWith(`CHAR`)?2e3:4e3})`:e;return D([...a.length?[`DECLARE`,...a.map(e=>`  ${e.name} ${s(e.type)}${e.out===`IN OUT`?` := :${e.name}`:``};`)]:[],`BEGIN`,`  ${r}${i.length?`(${i.map(e=>e.out?e.name:`:${e.name}`).join(`, `)})`:``};`,...a.map(e=>e.type===`REF CURSOR`?`  DBMS_SQL.RETURN_RESULT(${e.name});`:`  DBMS_OUTPUT.PUT_LINE('${e.name}: ' || ${e.name});`),`END;`].join(`
`))}let l=o.map(e=>e.trim()).filter(Boolean).map((t,n)=>{let r=/^(INOUT|IN|OUT|VARIADIC)\s+/i.exec(t),i=t.slice(r?.[0].length??0),a=(e===`postgres`||e===`redshift`||e===`snowflake`||e===`trino`)&&(j.test(i)||!/\s/.test(i))?null:/^("(?:[^"]|"")+"|\S+)\s+(.*)$/s.exec(i),o=(a?.[1]??`arg${n+1}`).replace(/[^\p{L}\p{N}_]/gu,`_`).replace(/^(?=\d)/,`_`),s=r?.[1]?.toUpperCase();return e===`mysql`&&(s===`OUT`||s===`INOUT`)?(c.push(o),`@${o}`):e===`db2`&&s===`OUT`?`?`:e===`hana`&&s?s===`IN`?`:${o}`:s===`OUT`?`?`:`:${o}`:s===`OUT`?`NULL`:`${s===`VARIADIC`?`VARIADIC `:``}:${o}${e===`postgres`?`::${a?.[2]??i}`:``}`}),u=`${C(e,t,n)}(${l.join(`, `)})`;return e===`db2`&&n.kind===`function`?n.rows?`SELECT * FROM TABLE(${u}) AS T;
`:`VALUES ${u};
`:e===`hana`&&n.kind===`function`?n.rows?`SELECT * FROM ${u};
`:`SELECT ${u} AS RESULT FROM DUMMY;
`:e===`databricks`&&n.rows?`SELECT * FROM ${u};
`:e===`snowflake`&&n.rows?`SELECT * FROM TABLE(${u});
`:n.kind===`function`?e===`postgres`?`SELECT * FROM ${u};
`:`SELECT ${u} AS result;
`:`CALL ${u};
${c.length?`SELECT ${c.map(t=>`@${t} AS ${i(t,e)}`).join(`, `)};
`:``}`}function N(e,t){let n=a(e,t).filter(e=>e.kind!==`comment`&&e.kind!==`semicolon`);if(n.some(e=>e.kind===`hint`))return null;let r=e=>n[e]?.kind===`word`?n[e].text.toUpperCase():``;if(r(0)!==`SELECT`)return null;let i=n.map((e,t)=>e.depth===0?r(t):``);if(i.some(e=>[`JOIN`,`UNION`,`INTERSECT`,`EXCEPT`,`GROUP`,`HAVING`,`DISTINCT`,`DISTINCTROW`,`INTO`,`STRAIGHT_JOIN`].includes(e)))return null;let o=i.indexOf(`FROM`);if(t===`oracle`&&i.some(e=>/^(?:MINUS|APPLY|PIVOT|UNPIVOT|MODEL|CONNECT|START|SAMPLE|PARTITION|MATCH_RECOGNIZE|RETURNING)$/.test(e))||t===`mssql`&&(i.filter(e=>e===`SELECT`).length>1||i.some(e=>/^(?:APPLY|PIVOT|UNPIVOT)$/.test(e)))||o<0||n.slice(1,o).some(e=>e.kind===`word`&&e.text.toUpperCase()===`SELECT`))return null;let s=o+1;for(r(s)===`ONLY`&&s++;n[s+1]?.text===`.`;)s+=2;let c=n[s];if(!c||c.kind!==`word`&&c.kind!==`ident`)return null;let l=n.findIndex((e,t)=>t>s&&e.depth===0&&[`WHERE`,`ORDER`,`LIMIT`,`OFFSET`,`FETCH`,`FOR`,`WINDOW`,`LOCK`,`WITH`,`OPTION`].includes(r(t))),u=n.slice(s+1,l<0?void 0:l);if(u.length>2||u.some(e=>e.kind!==`word`&&e.kind!==`ident`)||u.length===2&&u[0].text.toUpperCase()!==`AS`)return null;if(c.kind===`word`)return d(t)?c.text.toUpperCase():c.text;let f=c.text[0]===`[`?`]`:c.text[0];return c.text.slice(1,-1).replaceAll(f+f,f)}export{w as a,v as c,b as d,y as f,O as i,x as l,S as n,A as o,T as r,N as s,M as t,_ as u};