--
-- PostgreSQL database dump
--


-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

-- Set timezone to Indian Standard Time
SET timezone = 'Asia/Kolkata';

--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;


ALTER FUNCTION public.update_updated_at_column() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: fee_receipts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.fee_receipts (
    id integer NOT NULL,
    receipt_no character varying(50) NOT NULL,
    student_name character varying(150) NOT NULL,
    parent_name character varying(150),
    class character varying(50) NOT NULL,
    academic_year character varying(50) NOT NULL,
    amount numeric(12,2) DEFAULT 0 NOT NULL,
    amount_in_words text,
    payment_mode character varying(20) NOT NULL,
    date date DEFAULT CURRENT_DATE NOT NULL,
    school_maintenance_fee numeric(12,2) DEFAULT 0 NOT NULL,
    term_fee numeric(12,2) DEFAULT 0 NOT NULL,
    tuition_fee numeric(12,2) DEFAULT 0 NOT NULL,
    computer_fee numeric(12,2) DEFAULT 0 NOT NULL,
    library_fee numeric(12,2) DEFAULT 0 NOT NULL,
    lab_fee numeric(12,2) DEFAULT 0 NOT NULL,
    smart_class_fee numeric(12,2) DEFAULT 0 NOT NULL,
    sports_games_fee numeric(12,2) DEFAULT 0 NOT NULL,
    others_fee numeric(12,2) DEFAULT 0 NOT NULL,
    remarks text,
    pdf_path character varying(500) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fee_receipts_amount_check CHECK ((amount >= (0)::numeric)),
    CONSTRAINT fee_receipts_computer_fee_check CHECK ((computer_fee >= (0)::numeric)),
    CONSTRAINT fee_receipts_lab_fee_check CHECK ((lab_fee >= (0)::numeric)),
    CONSTRAINT fee_receipts_library_fee_check CHECK ((library_fee >= (0)::numeric)),
    CONSTRAINT fee_receipts_others_fee_check CHECK ((others_fee >= (0)::numeric)),
    CONSTRAINT fee_receipts_payment_mode_check CHECK (((payment_mode)::text = ANY ((ARRAY['Cash'::character varying, 'UPI'::character varying, 'Bank'::character varying, 'Card'::character varying, 'Cheque'::character varying])::text[]))),
    CONSTRAINT fee_receipts_school_maintenance_fee_check CHECK ((school_maintenance_fee >= (0)::numeric)),
    CONSTRAINT fee_receipts_smart_class_fee_check CHECK ((smart_class_fee >= (0)::numeric)),
    CONSTRAINT fee_receipts_sports_games_fee_check CHECK ((sports_games_fee >= (0)::numeric)),
    CONSTRAINT fee_receipts_term_fee_check CHECK ((term_fee >= (0)::numeric)),
    CONSTRAINT fee_receipts_tuition_fee_check CHECK ((tuition_fee >= (0)::numeric)),
    CONSTRAINT total_amount_consistency CHECK ((amount = ((((((((school_maintenance_fee + term_fee) + tuition_fee) + computer_fee) + library_fee) + lab_fee) + smart_class_fee) + sports_games_fee) + others_fee)))
);


ALTER TABLE public.fee_receipts OWNER TO postgres;

--
-- Name: fee_receipts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.fee_receipts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.fee_receipts_id_seq OWNER TO postgres;

--
-- Name: fee_receipts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.fee_receipts_id_seq OWNED BY public.fee_receipts.id;


--
-- Name: salary_receipts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.salary_receipts (
    id integer NOT NULL,
    receipt_no character varying(50) NOT NULL,
    employee_name character varying(150) NOT NULL,
    employee_id character varying(100) NOT NULL,
    basic_salary numeric(12,2) NOT NULL,
    allowances numeric(12,2) NOT NULL,
    deductions numeric(12,2) NOT NULL,
    net_salary numeric(12,2) NOT NULL,
    month character varying(20) NOT NULL,
    pdf_path character varying(500) NOT NULL,
    batch_id character varying(80),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.salary_receipts OWNER TO postgres;

--
-- Name: salary_receipts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.salary_receipts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.salary_receipts_id_seq OWNER TO postgres;

--
-- Name: salary_receipts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.salary_receipts_id_seq OWNED BY public.salary_receipts.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    password character varying(255) NOT NULL,
    reset_token character varying(255),
    reset_token_expiry timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: fee_receipts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_receipts ALTER COLUMN id SET DEFAULT nextval('public.fee_receipts_id_seq'::regclass);


--
-- Name: salary_receipts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.salary_receipts ALTER COLUMN id SET DEFAULT nextval('public.salary_receipts_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: fee_receipts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.fee_receipts (id, receipt_no, student_name, parent_name, class, academic_year, amount, amount_in_words, payment_mode, date, school_maintenance_fee, term_fee, tuition_fee, computer_fee, library_fee, lab_fee, smart_class_fee, sports_games_fee, others_fee, remarks, pdf_path, created_at, updated_at) FROM stdin;
2	FEE-2026-0001	Nikhil Gowda S	Srinivas V	12	2026-27	20000.00	Twenty Thousand Only	UPI	2026-05-04	5000.00	5000.00	5000.00	5000.00	0.00	0.00	0.00	0.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0001.pdf	2026-05-04 19:33:04.761667+05:30	2026-05-04 19:33:04.761667+05:30
3	FEE-2026-0002	Nikhil Gowda S	Srinivas V	12	2026-27	25251.00	Twenty Five Thousand Two Hundred and Fifty One Only	UPI	2026-05-04	5000.00	5000.00	5000.00	5000.00	5251.00	0.00	0.00	0.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0002.pdf	2026-05-04 19:40:29.270966+05:30	2026-05-04 19:40:29.270966+05:30
4	FEE-2026-0003	Bharat	tttttt	11	2026-27	14989.00	Fourteen Thousand Nine Hundred and Eighty Nine Only	Cash	2026-05-05	5000.00	5000.00	2000.00	1000.00	1989.00	0.00	0.00	0.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0003.pdf	2026-05-05 11:06:24.398346+05:30	2026-05-05 11:06:24.398346+05:30
5	FEE-2026-0004	Chandan	hhhh	2	2026-27	52282.00	Fifty Two Thousand Two Hundred and Eighty Two Only	Cash	2026-05-05	40404.00	3000.00	4434.00	0.00	0.00	0.00	0.00	4444.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0004.pdf	2026-05-05 12:05:44.518267+05:30	2026-05-05 12:05:44.518267+05:30
6	FEE-2026-0005	vidya	aaa	ukg	2026-27	16978.00	Sixteen Thousand Nine Hundred and Seventy Eight Only	Cash	2026-05-05	5000.00	2000.00	2998.00	0.00	2000.00	0.00	0.00	4980.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0005.pdf	2026-05-05 12:12:15.901828+05:30	2026-05-05 12:12:15.901828+05:30
7	FEE-2026-0006	vidya	aaa	ukg	2026-27	16978.00	Sixteen Thousand Nine Hundred and Seventy Eight Only	Cash	2026-05-05	5000.00	2000.00	2998.00	0.00	2000.00	0.00	0.00	4980.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0006.pdf	2026-05-05 12:16:08.183308+05:30	2026-05-05 12:16:08.183308+05:30
8	FEE-2026-0007	channnnnnn	aaa	ukg	2026-27	24978.00	Twenty Four Thousand Nine Hundred and Seventy Eight Only	Cash	2026-05-05	5000.00	2000.00	2998.00	0.00	2000.00	0.00	8000.00	4980.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0007.pdf	2026-05-05 12:22:23.32556+05:30	2026-05-05 12:22:23.32556+05:30
9	FEE-2026-0008	channnnnnndduuuu	aaa	ukg	2026-27	24978.00	Twenty Four Thousand Nine Hundred and Seventy Eight Only	Cash	2026-05-05	5000.00	2000.00	2998.00	0.00	2000.00	0.00	8000.00	4980.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0008.pdf	2026-05-05 12:24:16.160022+05:30	2026-05-05 12:24:16.160022+05:30
10	FEE-2026-0009	channnnnnndduuuu	aaa	ukg	2026-27	24978.00	Twenty Four Thousand Nine Hundred and Seventy Eight Only	Cash	2026-05-05	5000.00	2000.00	2998.00	0.00	2000.00	0.00	8000.00	4980.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0009.pdf	2026-05-05 12:25:11.007153+05:30	2026-05-05 12:25:11.007153+05:30
11	FEE-2026-0010	channnnnnndduuuu uanausn  iasckascbh	aaa	ukg	2026-27	24978.00	Twenty Four Thousand Nine Hundred and Seventy Eight Only	Cash	2026-05-05	5000.00	2000.00	2998.00	0.00	2000.00	0.00	8000.00	4980.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0010.pdf	2026-05-05 12:28:43.396926+05:30	2026-05-05 12:28:43.396926+05:30
12	FEE-2026-0011	channnnnnndduuuu uanausn  iasckascbh	aaa	ukg	2026-27	24978.00	Twenty Four Thousand Nine Hundred and Seventy Eight Only	Cash	2026-05-05	5000.00	2000.00	2998.00	0.00	2000.00	0.00	8000.00	4980.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0011.pdf	2026-05-05 12:32:00.301772+05:30	2026-05-05 12:32:00.301772+05:30
13	FEE-2026-0012	channnnnnndduuuu uanausn  iasckascbh	aaa	ukg	2026-27	24978.00	Twenty Four Thousand Nine Hundred and Seventy Eight Only	Cash	2026-05-05	5000.00	2000.00	2998.00	0.00	2000.00	0.00	8000.00	4980.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0012.pdf	2026-05-05 12:36:01.070645+05:30	2026-05-05 12:36:01.070645+05:30
14	FEE-2026-0013	channnnnnndduuuu uanausn  iasckascbh	aaa	ukg	2026-27	24978.00	Twenty Four Thousand Nine Hundred and Seventy Eight Only	Cash	2026-05-05	5000.00	2000.00	2998.00	0.00	2000.00	0.00	8000.00	4980.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0013.pdf	2026-05-05 12:38:56.592904+05:30	2026-05-05 12:38:56.592904+05:30
15	FEE-2026-0014	channnnnnndduuuu uanausn  iasckascbh	aaa	ukg	2026-27	24978.00	Twenty Four Thousand Nine Hundred and Seventy Eight Only	Cash	2026-05-05	5000.00	2000.00	2998.00	0.00	2000.00	0.00	8000.00	4980.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0014.pdf	2026-05-05 13:54:00.12145+05:30	2026-05-05 13:54:00.12145+05:30
16	FEE-2026-0015	channnnnnndduuuu uanausn  iasckascbh	aaa	ukg	2026-27	24978.00	Twenty Four Thousand Nine Hundred and Seventy Eight Only	Cash	2026-05-05	5000.00	2000.00	2998.00	0.00	2000.00	0.00	8000.00	4980.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0015.pdf	2026-05-05 13:58:23.78524+05:30	2026-05-05 13:58:23.78524+05:30
17	FEE-2026-0016	devdev	gggg	7	2026-27	5257.00	Five Thousand Two Hundred and Fifty Seven Only	Cash	2026-05-05	5000.00	100.00	66.00	11.00	22.00	33.00	25.00	0.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0016.pdf	2026-05-05 14:20:23.165248+05:30	2026-05-05 14:20:23.165248+05:30
18	FEE-2026-0017	nnnn	rrr	6	2026-27	13998.00	Thirteen Thousand Nine Hundred and Ninety Eight Only	Cash	2026-05-06	4000.00	4000.00	0.00	1000.00	4000.00	0.00	0.00	998.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0017.pdf	2026-05-06 15:51:46.661251+05:30	2026-05-06 15:51:46.661251+05:30
19	FEE-2026-0018	dhanush	eeee	4	2026-27	14999.00	Fourteen Thousand Nine Hundred and Ninety Nine Only	Cash	2026-05-06	5000.00	0.00	0.00	5000.00	0.00	0.00	4999.00	0.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0018.pdf	2026-05-06 15:57:42.522744+05:30	2026-05-06 15:57:42.522744+05:30
20	FEE-2026-0019	chethan	sri	8	2026-27	10000.00	Ten Thousand Only	Cash	2026-05-06	5000.00	2000.00	0.00	0.00	1000.00	0.00	0.00	2000.00	0.00		C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\fees\\FEE-2026-0019.pdf	2026-05-06 16:58:35.01626+05:30	2026-05-06 16:58:35.01626+05:30
\.


--
-- Data for Name: salary_receipts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.salary_receipts (id, receipt_no, employee_name, employee_id, basic_salary, allowances, deductions, net_salary, month, pdf_path, batch_id, created_at, updated_at) FROM stdin;
1	SAL-2026-0001	Aarav Sharma	EMP001	20000.00	3000.00	1000.00	22000.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0001.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
2	SAL-2026-0002	Meera Iyer	EMP002	20500.00	3075.00	1025.00	22550.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0002.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
3	SAL-2026-0003	Karan Gupta	EMP003	21000.00	3150.00	1050.00	23100.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0003.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
4	SAL-2026-0004	Ishani Reddy	EMP004	21500.00	3225.00	1075.00	23650.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0004.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
5	SAL-2026-0005	Rohan Verma	EMP005	22000.00	3300.00	1100.00	24200.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0005.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
6	SAL-2026-0006	Sanya Malhotra	EMP006	22500.00	3375.00	1125.00	24750.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0006.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
7	SAL-2026-0007	Arjun Nair	EMP007	23000.00	3450.00	1150.00	25300.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0007.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
8	SAL-2026-0008	Zoya Khan	EMP008	23500.00	3525.00	1175.00	25850.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0008.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
9	SAL-2026-0009	Kabir Singh	EMP009	24000.00	3600.00	1200.00	26400.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0009.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
10	SAL-2026-0010	Ananya Das	EMP010	24500.00	3675.00	1225.00	26950.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0010.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
11	SAL-2026-0011	Vikram Rao	EMP011	25000.00	3750.00	1250.00	27500.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0011.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
12	SAL-2026-0012	Tara Kapoor	EMP012	25500.00	3825.00	1275.00	28050.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0012.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
13	SAL-2026-0013	Siddharth Bose	EMP013	26000.00	3900.00	1300.00	28600.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0013.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
14	SAL-2026-0014	Riya Sen	EMP014	26500.00	3975.00	1325.00	29150.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0014.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
15	SAL-2026-0015	Aditya Joshi	EMP015	27000.00	4050.00	1350.00	29700.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0015.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
16	SAL-2026-0016	Priya Mishra	EMP016	27500.00	4125.00	1375.00	30250.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0016.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
17	SAL-2026-0017	Yash Patel	EMP017	28000.00	4200.00	1400.00	30800.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0017.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
18	SAL-2026-0018	Sneha Kulkarni	EMP018	28500.00	4275.00	1425.00	31350.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0018.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
19	SAL-2026-0019	Aman Saxena	EMP019	29000.00	4350.00	1450.00	31900.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0019.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
20	SAL-2026-0020	Nandini Gupta	EMP020	29500.00	4425.00	1475.00	32450.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0020.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
21	SAL-2026-0021	Rahul Dravid	EMP021	30000.00	4500.00	1500.00	33000.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0021.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
22	SAL-2026-0022	Shikha Pandey	EMP022	30500.00	4575.00	1525.00	33550.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0022.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
23	SAL-2026-0023	Vijay Kumar	EMP023	31000.00	4650.00	1550.00	34100.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0023.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
24	SAL-2026-0024	Rekha Sharma	EMP024	31500.00	4725.00	1575.00	34650.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0024.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
25	SAL-2026-0025	Amit Shah	EMP025	32000.00	4800.00	1600.00	35200.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0025.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
26	SAL-2026-0026	Deepa Malik	EMP026	32500.00	4875.00	1625.00	35750.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0026.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
27	SAL-2026-0027	Suresh Raina	EMP027	33000.00	4950.00	1650.00	36300.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0027.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
28	SAL-2026-0028	Kavita Krishnamurthy	EMP028	33500.00	5025.00	1675.00	36850.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0028.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
29	SAL-2026-0029	Manish Pandey	EMP029	34000.00	5100.00	1700.00	37400.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0029.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
30	SAL-2026-0030	Pooja Hegde	EMP030	34500.00	5175.00	1725.00	37950.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0030.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
31	SAL-2026-0031	Ravi Shastri	EMP031	35000.00	5250.00	1750.00	38500.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0031.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
32	SAL-2026-0032	Sushma Swaraj	EMP032	35500.00	5325.00	1775.00	39050.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0032.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
33	SAL-2026-0033	Arun Jaitley	EMP033	36000.00	5400.00	1800.00	39600.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0033.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
34	SAL-2026-0034	Smriti Irani	EMP034	36500.00	5475.00	1825.00	40150.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0034.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
35	SAL-2026-0035	Nitish Kumar	EMP035	37000.00	5550.00	1850.00	40700.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0035.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
36	SAL-2026-0036	Mamata Banerjee	EMP036	37500.00	5625.00	1875.00	41250.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0036.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
37	SAL-2026-0037	Arvind Kejriwal	EMP037	38000.00	5700.00	1900.00	41800.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0037.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
38	SAL-2026-0038	Uddhav Thackeray	EMP038	38500.00	5775.00	1925.00	42350.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0038.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
39	SAL-2026-0039	Sharad Pawar	EMP039	39000.00	5850.00	1950.00	42900.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0039.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
40	SAL-2026-0040	Yogi Adityanath	EMP040	39500.00	5925.00	1975.00	43450.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0040.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
41	SAL-2026-0041	Rahul Gandhi	EMP041	40000.00	6000.00	2000.00	44000.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0041.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
42	SAL-2026-0042	Sonia Gandhi	EMP042	40500.00	6075.00	2025.00	44550.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0042.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
43	SAL-2026-0043	Manmohan Singh	EMP043	41000.00	6150.00	2050.00	45100.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0043.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
44	SAL-2026-0044	Pratibha Patil	EMP044	41500.00	6225.00	2075.00	45650.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0044.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
45	SAL-2026-0045	Pranab Mukherjee	EMP045	42000.00	6300.00	2100.00	46200.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0045.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
46	SAL-2026-0046	Abdul Kalam	EMP046	42500.00	6375.00	2125.00	46750.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0046.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
47	SAL-2026-0047	Atal Bihari Vajpayee	EMP047	43000.00	6450.00	2150.00	47300.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0047.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
48	SAL-2026-0048	Indira Gandhi	EMP048	43500.00	6525.00	2175.00	47850.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0048.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
49	SAL-2026-0049	Jawaharlal Nehru	EMP049	44000.00	6600.00	2200.00	48400.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0049.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
50	SAL-2026-0050	Mahatma Gandhi	EMP050	44500.00	6675.00	2225.00	48950.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0050.pdf	641fa66f-823b-4a1f-a049-85249d3c3d13	2026-05-05 14:44:04.29164+05:30	2026-05-05 14:44:04.29164+05:30
51	SAL-2026-0051	Aarav Sharma	EMP001	20000.00	3000.00	1000.00	22000.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0051.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
52	SAL-2026-0052	Meera Iyer	EMP002	20500.00	3075.00	1025.00	22550.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0052.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
53	SAL-2026-0053	Karan Gupta	EMP003	21000.00	3150.00	1050.00	23100.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0053.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
54	SAL-2026-0054	Ishani Reddy	EMP004	21500.00	3225.00	1075.00	23650.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0054.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
55	SAL-2026-0055	Rohan Verma	EMP005	22000.00	3300.00	1100.00	24200.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0055.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
56	SAL-2026-0056	Sanya Malhotra	EMP006	22500.00	3375.00	1125.00	24750.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0056.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
57	SAL-2026-0057	Arjun Nair	EMP007	23000.00	3450.00	1150.00	25300.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0057.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
58	SAL-2026-0058	Zoya Khan	EMP008	23500.00	3525.00	1175.00	25850.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0058.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
59	SAL-2026-0059	Kabir Singh	EMP009	24000.00	3600.00	1200.00	26400.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0059.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
60	SAL-2026-0060	Ananya Das	EMP010	24500.00	3675.00	1225.00	26950.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0060.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
61	SAL-2026-0061	Vikram Rao	EMP011	25000.00	3750.00	1250.00	27500.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0061.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
62	SAL-2026-0062	Tara Kapoor	EMP012	25500.00	3825.00	1275.00	28050.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0062.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
63	SAL-2026-0063	Siddharth Bose	EMP013	26000.00	3900.00	1300.00	28600.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0063.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
64	SAL-2026-0064	Riya Sen	EMP014	26500.00	3975.00	1325.00	29150.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0064.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
65	SAL-2026-0065	Aditya Joshi	EMP015	27000.00	4050.00	1350.00	29700.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0065.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
66	SAL-2026-0066	Priya Mishra	EMP016	27500.00	4125.00	1375.00	30250.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0066.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
67	SAL-2026-0067	Yash Patel	EMP017	28000.00	4200.00	1400.00	30800.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0067.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
68	SAL-2026-0068	Sneha Kulkarni	EMP018	28500.00	4275.00	1425.00	31350.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0068.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
69	SAL-2026-0069	Aman Saxena	EMP019	29000.00	4350.00	1450.00	31900.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0069.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
70	SAL-2026-0070	Nandini Gupta	EMP020	29500.00	4425.00	1475.00	32450.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0070.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
71	SAL-2026-0071	Rahul Dravid	EMP021	30000.00	4500.00	1500.00	33000.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0071.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
72	SAL-2026-0072	Shikha Pandey	EMP022	30500.00	4575.00	1525.00	33550.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0072.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
73	SAL-2026-0073	Vijay Kumar	EMP023	31000.00	4650.00	1550.00	34100.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0073.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
74	SAL-2026-0074	Rekha Sharma	EMP024	31500.00	4725.00	1575.00	34650.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0074.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
75	SAL-2026-0075	Amit Shah	EMP025	32000.00	4800.00	1600.00	35200.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0075.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
76	SAL-2026-0076	Deepa Malik	EMP026	32500.00	4875.00	1625.00	35750.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0076.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
77	SAL-2026-0077	Suresh Raina	EMP027	33000.00	4950.00	1650.00	36300.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0077.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
78	SAL-2026-0078	Kavita Krishnamurthy	EMP028	33500.00	5025.00	1675.00	36850.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0078.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
79	SAL-2026-0079	Manish Pandey	EMP029	34000.00	5100.00	1700.00	37400.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0079.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
80	SAL-2026-0080	Pooja Hegde	EMP030	34500.00	5175.00	1725.00	37950.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0080.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
81	SAL-2026-0081	Ravi Shastri	EMP031	35000.00	5250.00	1750.00	38500.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0081.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
82	SAL-2026-0082	Sushma Swaraj	EMP032	35500.00	5325.00	1775.00	39050.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0082.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
83	SAL-2026-0083	Arun Jaitley	EMP033	36000.00	5400.00	1800.00	39600.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0083.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
84	SAL-2026-0084	Smriti Irani	EMP034	36500.00	5475.00	1825.00	40150.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0084.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
85	SAL-2026-0085	Nitish Kumar	EMP035	37000.00	5550.00	1850.00	40700.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0085.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
86	SAL-2026-0086	Mamata Banerjee	EMP036	37500.00	5625.00	1875.00	41250.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0086.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
87	SAL-2026-0087	Arvind Kejriwal	EMP037	38000.00	5700.00	1900.00	41800.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0087.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
88	SAL-2026-0088	Uddhav Thackeray	EMP038	38500.00	5775.00	1925.00	42350.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0088.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
89	SAL-2026-0089	Sharad Pawar	EMP039	39000.00	5850.00	1950.00	42900.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0089.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
90	SAL-2026-0090	Yogi Adityanath	EMP040	39500.00	5925.00	1975.00	43450.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0090.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
91	SAL-2026-0091	Rahul Gandhi	EMP041	40000.00	6000.00	2000.00	44000.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0091.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
92	SAL-2026-0092	Sonia Gandhi	EMP042	40500.00	6075.00	2025.00	44550.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0092.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
93	SAL-2026-0093	Manmohan Singh	EMP043	41000.00	6150.00	2050.00	45100.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0093.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
94	SAL-2026-0094	Pratibha Patil	EMP044	41500.00	6225.00	2075.00	45650.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0094.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
95	SAL-2026-0095	Pranab Mukherjee	EMP045	42000.00	6300.00	2100.00	46200.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0095.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
96	SAL-2026-0096	Abdul Kalam	EMP046	42500.00	6375.00	2125.00	46750.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0096.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
97	SAL-2026-0097	Atal Bihari Vajpayee	EMP047	43000.00	6450.00	2150.00	47300.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0097.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
98	SAL-2026-0098	Indira Gandhi	EMP048	43500.00	6525.00	2175.00	47850.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0098.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
99	SAL-2026-0099	Jawaharlal Nehru	EMP049	44000.00	6600.00	2200.00	48400.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0099.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
100	SAL-2026-0100	Mahatma Gandhi	EMP050	44500.00	6675.00	2225.00	48950.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0100.pdf	d2b89708-32f9-413e-89e5-0ab4aab3da72	2026-05-05 15:04:14.532336+05:30	2026-05-05 15:04:14.532336+05:30
101	SAL-2026-0101	Aarav Sharma	EMP001	20000.00	3000.00	1000.00	22000.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0101.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
102	SAL-2026-0102	Meera Iyer	EMP002	20500.00	3075.00	1025.00	22550.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0102.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
103	SAL-2026-0103	Karan Gupta	EMP003	21000.00	3150.00	1050.00	23100.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0103.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
104	SAL-2026-0104	Ishani Reddy	EMP004	21500.00	3225.00	1075.00	23650.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0104.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
105	SAL-2026-0105	Rohan Verma	EMP005	22000.00	3300.00	1100.00	24200.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0105.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
106	SAL-2026-0106	Sanya Malhotra	EMP006	22500.00	3375.00	1125.00	24750.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0106.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
107	SAL-2026-0107	Arjun Nair	EMP007	23000.00	3450.00	1150.00	25300.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0107.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
108	SAL-2026-0108	Zoya Khan	EMP008	23500.00	3525.00	1175.00	25850.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0108.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
109	SAL-2026-0109	Kabir Singh	EMP009	24000.00	3600.00	1200.00	26400.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0109.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
110	SAL-2026-0110	Ananya Das	EMP010	24500.00	3675.00	1225.00	26950.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0110.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
111	SAL-2026-0111	Vikram Rao	EMP011	25000.00	3750.00	1250.00	27500.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0111.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
112	SAL-2026-0112	Tara Kapoor	EMP012	25500.00	3825.00	1275.00	28050.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0112.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
113	SAL-2026-0113	Siddharth Bose	EMP013	26000.00	3900.00	1300.00	28600.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0113.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
114	SAL-2026-0114	Riya Sen	EMP014	26500.00	3975.00	1325.00	29150.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0114.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
115	SAL-2026-0115	Aditya Joshi	EMP015	27000.00	4050.00	1350.00	29700.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0115.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
116	SAL-2026-0116	Priya Mishra	EMP016	27500.00	4125.00	1375.00	30250.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0116.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
117	SAL-2026-0117	Yash Patel	EMP017	28000.00	4200.00	1400.00	30800.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0117.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
118	SAL-2026-0118	Sneha Kulkarni	EMP018	28500.00	4275.00	1425.00	31350.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0118.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
119	SAL-2026-0119	Aman Saxena	EMP019	29000.00	4350.00	1450.00	31900.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0119.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
120	SAL-2026-0120	Nandini Gupta	EMP020	29500.00	4425.00	1475.00	32450.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0120.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
121	SAL-2026-0121	Rahul Dravid	EMP021	30000.00	4500.00	1500.00	33000.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0121.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
122	SAL-2026-0122	Shikha Pandey	EMP022	30500.00	4575.00	1525.00	33550.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0122.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
123	SAL-2026-0123	Vijay Kumar	EMP023	31000.00	4650.00	1550.00	34100.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0123.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
124	SAL-2026-0124	Rekha Sharma	EMP024	31500.00	4725.00	1575.00	34650.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0124.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
125	SAL-2026-0125	Amit Shah	EMP025	32000.00	4800.00	1600.00	35200.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0125.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
126	SAL-2026-0126	Deepa Malik	EMP026	32500.00	4875.00	1625.00	35750.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0126.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
127	SAL-2026-0127	Suresh Raina	EMP027	33000.00	4950.00	1650.00	36300.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0127.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
128	SAL-2026-0128	Kavita Krishnamurthy	EMP028	33500.00	5025.00	1675.00	36850.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0128.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
129	SAL-2026-0129	Manish Pandey	EMP029	34000.00	5100.00	1700.00	37400.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0129.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
130	SAL-2026-0130	Pooja Hegde	EMP030	34500.00	5175.00	1725.00	37950.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0130.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
131	SAL-2026-0131	Ravi Shastri	EMP031	35000.00	5250.00	1750.00	38500.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0131.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
132	SAL-2026-0132	Sushma Swaraj	EMP032	35500.00	5325.00	1775.00	39050.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0132.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
133	SAL-2026-0133	Arun Jaitley	EMP033	36000.00	5400.00	1800.00	39600.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0133.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
134	SAL-2026-0134	Smriti Irani	EMP034	36500.00	5475.00	1825.00	40150.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0134.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
135	SAL-2026-0135	Nitish Kumar	EMP035	37000.00	5550.00	1850.00	40700.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0135.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
136	SAL-2026-0136	Mamata Banerjee	EMP036	37500.00	5625.00	1875.00	41250.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0136.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
137	SAL-2026-0137	Arvind Kejriwal	EMP037	38000.00	5700.00	1900.00	41800.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0137.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
138	SAL-2026-0138	Uddhav Thackeray	EMP038	38500.00	5775.00	1925.00	42350.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0138.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
139	SAL-2026-0139	Sharad Pawar	EMP039	39000.00	5850.00	1950.00	42900.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0139.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
140	SAL-2026-0140	Yogi Adityanath	EMP040	39500.00	5925.00	1975.00	43450.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0140.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
141	SAL-2026-0141	Rahul Gandhi	EMP041	40000.00	6000.00	2000.00	44000.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0141.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
142	SAL-2026-0142	Sonia Gandhi	EMP042	40500.00	6075.00	2025.00	44550.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0142.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
143	SAL-2026-0143	Manmohan Singh	EMP043	41000.00	6150.00	2050.00	45100.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0143.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
144	SAL-2026-0144	Pratibha Patil	EMP044	41500.00	6225.00	2075.00	45650.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0144.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
145	SAL-2026-0145	Pranab Mukherjee	EMP045	42000.00	6300.00	2100.00	46200.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0145.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
146	SAL-2026-0146	Abdul Kalam	EMP046	42500.00	6375.00	2125.00	46750.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0146.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
147	SAL-2026-0147	Atal Bihari Vajpayee	EMP047	43000.00	6450.00	2150.00	47300.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0147.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
148	SAL-2026-0148	Indira Gandhi	EMP048	43500.00	6525.00	2175.00	47850.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0148.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
149	SAL-2026-0149	Jawaharlal Nehru	EMP049	44000.00	6600.00	2200.00	48400.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0149.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
150	SAL-2026-0150	Mahatma Gandhi	EMP050	44500.00	6675.00	2225.00	48950.00	May 2026	C:\\Users\\NIKHIL GOWDA S\\Receipt_Managment_System\\backend\\uploads\\salary\\SAL-2026-0150.pdf	f922488a-e1cd-452b-82e9-4347b7c16c0c	2026-05-06 14:27:04.832239+05:30	2026-05-06 14:27:04.832239+05:30
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, email, password, reset_token, reset_token_expiry, created_at) FROM stdin;
1	admin	mr.nikhilgowda2021@gmail.com	$2a$12$TGIUQE9mRsHxL/rqQRw1Hu38QJltIxHPYhesIXl3sTFoAn5zwwD/y	\N	\N	2026-05-04 19:20:56.188639+05:30
\.


--
-- Name: fee_receipts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.fee_receipts_id_seq', 20, true);


--
-- Name: salary_receipts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.salary_receipts_id_seq', 150, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 58, true);


--
-- Name: fee_receipts fee_receipts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_receipts
    ADD CONSTRAINT fee_receipts_pkey PRIMARY KEY (id);


--
-- Name: fee_receipts fee_receipts_receipt_no_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fee_receipts
    ADD CONSTRAINT fee_receipts_receipt_no_key UNIQUE (receipt_no);


--
-- Name: salary_receipts salary_receipts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.salary_receipts
    ADD CONSTRAINT salary_receipts_pkey PRIMARY KEY (id);


--
-- Name: salary_receipts salary_receipts_receipt_no_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.salary_receipts
    ADD CONSTRAINT salary_receipts_receipt_no_key UNIQUE (receipt_no);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: idx_fee_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_fee_date ON public.fee_receipts USING btree (date);


--
-- Name: idx_fee_student_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_fee_student_name ON public.fee_receipts USING btree (student_name);


--
-- Name: idx_salary_batch_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_salary_batch_id ON public.salary_receipts USING btree (batch_id);


--
-- Name: idx_salary_employee_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_salary_employee_id ON public.salary_receipts USING btree (employee_id);


--
-- Name: idx_salary_employee_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_salary_employee_name ON public.salary_receipts USING btree (employee_name);


--
-- Name: idx_salary_month; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_salary_month ON public.salary_receipts USING btree (month);


--
-- Name: fee_receipts update_fee_receipts_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_fee_receipts_updated_at BEFORE UPDATE ON public.fee_receipts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: salary_receipts update_salary_receipts_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_salary_receipts_updated_at BEFORE UPDATE ON public.salary_receipts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- PostgreSQL database dump complete
--


